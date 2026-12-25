// src/modules/oauth/oauth.service.js
const argon2 = require('argon2');
const { v4: uuid } = require('uuid');
const config = require('../../config');
const logger = require('../../config/logger');
const AppError = require('../../shared/utils/AppError');
const tokenHelper = require('../../shared/utils/tokenHelper');
const authHelper = require('../../shared/utils/authHelper');
const cryptoHelper = require('../../shared/utils/cryptoHelper');

const STATE_TTL_MIN = (config.oauth && config.oauth.stateTtlMinutes) || 10;
const HTTP_TIMEOUT_MS = 10000;
// LinkedIn (web app + client_secret) tidak memakai PKCE; mengirim code_verifier bisa membuat token request ditolak.
// Keamanan tetap terjaga oleh client_secret + state (terikat cookie di frontend).
const NO_PKCE_PROVIDERS = new Set(['linkedin']);

// ---------- Normalisasi profile per provider ----------
// Hasil: { id, username, email, emailVerified, name, avatar }
const normalizers = {
  google: (p) => ({ id: p.sub, username: null, email: p.email, emailVerified: p.email_verified === true, name: p.name, avatar: p.picture }),
  linkedin: (p) => ({ id: p.sub, username: null, email: p.email, emailVerified: p.email_verified === true, name: p.name, avatar: p.picture }),
  // Email Microsoft tidak dijamin terverifikasi -> jangan dipakai untuk auto-link
  microsoft: (p) => ({ id: p.sub, username: null, email: p.email, emailVerified: false, name: p.name, avatar: p.picture }),
  github: (p, extra) => ({
    id: String(p.id), username: p.login, email: extra.email, emailVerified: extra.emailVerified,
    name: p.name || p.login, avatar: p.avatar_url,
  }),
};

// Hanya izinkan path relatif atau origin yang di-whitelist (cegah open redirect)
const sanitizeRedirect = (url) => {
  if (!url) return null;
  if (url.startsWith('/') && !url.startsWith('//')) return url;
  try {
    const { origin } = new URL(url);
    const allowed = (config.oauth && config.oauth.allowedRedirectOrigins) || [];
    return allowed.includes(origin) ? url : null;
  } catch {
    return null;
  }
};

const httpJson = async (url, options, label) => {
  let res;
  try {
    res = await fetch(url, { ...options, signal: AbortSignal.timeout(HTTP_TIMEOUT_MS) });
  } catch (err) {
    logger.error({ err, label }, 'OAuth: gagal menghubungi provider');
    throw new AppError('Gagal menghubungi provider OAuth', 502);
  }
  const body = await res.json().catch(() => null);
  if (!res.ok || !body || (!Array.isArray(body) && body.error)) {
    logger.warn({
      label,
      status: res.status,
      error: body && body.error,
      errorDescription: body && (body.error_description || body.message),
    }, 'OAuth: provider menolak request');
    throw new AppError(`Provider OAuth menolak permintaan (${label})`, 502);
  }
  return body;
};

// Factory + Dependency Injection
const createOauthService = (oauthRepository, authRepository) => {
  const getProvider = async (code) => {
    const p = await oauthRepository.findActiveProvider(code);
    if (!p) throw new AppError('Provider OAuth tidak ditemukan atau tidak aktif', 404);
    // .env menang atas DB (client_id, client_secret, redirect_uri)
    const env = (config.oauth && config.oauth.providers && config.oauth.providers[code]) || {};
    const merged = { ...p, ...env };
    if (!merged.clientId || !merged.clientSecret || merged.clientId.startsWith('your-'))
      throw new AppError(`Provider ${code} belum dikonfigurasi (client id/secret)`, 503);
    return { ...merged, clientSecret: cryptoHelper.decryptIfEncrypted(merged.clientSecret) };
  };

  // Sama dengan issueTokens di auth.service (bisa di-refactor ke shared helper nanti)
  const issueTokens = async (user, meta) => {
    const { roles, permissions } = await authRepository.getUserRolesAndPermissions(user.userId);
    const accessToken = tokenHelper.signAccess(authHelper.buildJwtPayload(user, roles, permissions));
    const refreshToken = uuid();
    const decoded = tokenHelper.decode(accessToken);

    await Promise.all([
      authRepository.saveToken({
        userId: user.userId, tokenType: 'ACCESS_JTI', tokenValue: decoded.jti,
        expiresAt: new Date(decoded.exp * 1000), ipAddress: meta.ip,
      }),
      authRepository.saveToken({
        userId: user.userId, tokenType: 'REFRESH', tokenValue: refreshToken,
        expiresAt: authHelper.refreshExpiresAt(), deviceInfo: meta.userAgent, ipAddress: meta.ip,
      }),
    ]);
    return authHelper.buildAuthResponse(user, roles, permissions, accessToken, refreshToken);
  };

  const audit = (data) =>
    authRepository.createAuditLog(data).catch((err) => logger.error({ err }, 'Gagal menulis audit log'));

  // ---------- Panggilan ke provider ----------
  const exchangeCode = async (provider, code, codeVerifier) => {
    const body = new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: provider.redirectUri,
      client_id: provider.clientId,
      client_secret: provider.clientSecret,
    });
    if (codeVerifier) body.set('code_verifier', codeVerifier);
    const tokens = await httpJson(provider.tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body,
    }, 'token');
    if (!tokens.access_token) throw new AppError('Provider OAuth tidak mengembalikan access token', 502);
    return tokens;
  };

  const fetchProfile = async (provider, accessToken) => {
    const normalize = normalizers[provider.providerCode];
    if (!normalize || !provider.userinfoUrl)
      throw new AppError(`Provider ${provider.providerCode} belum didukung`, 501);

    const headers = { Authorization: `Bearer ${accessToken}`, Accept: 'application/json', 'User-Agent': 'tms-oauth' };
    const raw = await httpJson(provider.userinfoUrl, { headers }, 'userinfo');

    let extra = {};
    if (provider.providerCode === 'github') {
      // Email GitHub sering private -> ambil dari /user/emails (butuh scope user:email)
      const emails = await httpJson(`${provider.userinfoUrl}/emails`, { headers }, 'emails').catch(() => []);
      const primary = Array.isArray(emails) ? emails.find((e) => e.primary && e.verified) : null;
      extra = { email: primary ? primary.email : null, emailVerified: !!primary };
    }

    const profile = normalize(raw, extra);
    if (!profile.id) throw new AppError('Profile provider tidak valid', 502);
    return { profile, raw };
  };

  const buildAccountData = (provider, profile, raw, tokens) => ({
    providerId: provider.providerId,
    providerCode: provider.providerCode,
    providerUserId: String(profile.id),
    providerUsername: profile.username || null,
    providerEmail: profile.email ? profile.email.toLowerCase() : null,
    providerName: profile.name || null,
    providerAvatarUrl: profile.avatar || null,
    accessToken: cryptoHelper.encrypt(tokens.access_token),
    refreshToken: cryptoHelper.encrypt(tokens.refresh_token),
    idToken: cryptoHelper.encrypt(tokens.id_token),
    tokenExpiresAt: tokens.expires_in ? new Date(Date.now() + Number(tokens.expires_in) * 1000) : null,
    rawProfile: raw && !Array.isArray(raw) ? raw : null,
  });

  const generateUsername = async (profile) => {
    const seed = (profile.username || profile.email.split('@')[0]).replace(/[^a-zA-Z0-9_]/g, '').slice(0, 40) || 'user';
    let candidate = seed;
    for (let i = 0; i < 6; i += 1) {
      // eslint-disable-next-line no-await-in-loop
      if (!(await authRepository.findByUsername(candidate))) return candidate;
      candidate = `${seed}${Math.floor(1000 + Math.random() * 9000)}`;
    }
    return `${seed}_${uuid().slice(0, 8)}`;
  };

  const assertUserCanLogin = (user) => {
    if (!user) throw new AppError('User tidak ditemukan', 404);
    if (user.lockedUntil && new Date(user.lockedUntil) > new Date())
      throw new AppError(`Akun terkunci sampai ${new Date(user.lockedUntil).toLocaleString('id-ID')}.`, 423);
  };

  // ---------- Flow: login / register ----------
  const loginOrRegister = async (provider, profile, raw, tokens, meta) => {
    const accountData = buildAccountData(provider, profile, raw, tokens);
    const existingAccount = await oauthRepository.findAccountByProviderUser(provider.providerId, accountData.providerUserId);

    // 1) Akun provider sudah terhubung -> login
    if (existingAccount) {
      const user = await oauthRepository.findUserById(existingAccount.userId);
      assertUserCanLogin(user);
      if (!user.isActive) throw new AppError('Akun tidak aktif', 403);

      await oauthRepository.updateAccount(existingAccount.oauthAccountId, accountData);
      await authRepository.resetFailedAttempts(user.userId, meta.ip);
      await audit({ userId: user.userId, action: 'OAUTH_LOGIN', status: 'SUCCESS', ipAddress: meta.ip, userAgent: meta.userAgent, detail: `Login via ${provider.providerCode}` });
      return { ...(await issueTokens(user, meta)), isNewUser: false };
    }

    // Selanjutnya wajib ada email yang terverifikasi oleh provider
    if (!profile.email) throw new AppError('Provider tidak memberikan email. Pastikan izin email diberikan.', 400);
    if (!profile.emailVerified) throw new AppError('Email dari provider belum terverifikasi', 403);
    const email = profile.email.toLowerCase();

    // 2) Email sudah terdaftar -> auto-link (aman karena email terverifikasi provider)
    const existingUser = await authRepository.findByEmail(email);
    if (existingUser) {
      const user = await oauthRepository.findUserById(existingUser.userId);
      assertUserCanLogin(user);
      if (!user.isActive) await authRepository.activateUser(user.userId);

      await oauthRepository.createAccount({ ...accountData, userId: user.userId });
      await authRepository.resetFailedAttempts(user.userId, meta.ip);
      await audit({ userId: user.userId, action: 'OAUTH_LINK', status: 'SUCCESS', ipAddress: meta.ip, userAgent: meta.userAgent, detail: `Auto-link ${provider.providerCode} via email` });
      return { ...(await issueTokens({ ...user, isActive: true }, meta)), isNewUser: false };
    }

    // 3) User baru. password_hash NOT NULL -> isi hash dari password acak yang tidak pernah dibagikan
    const passwordHash = await argon2.hash(uuid() + uuid(), config.argon2);
    const username = await generateUsername({ ...profile, email });
    const userId = await oauthRepository.createUserWithAccount({
      user: {
        username, email, passwordHash,
        fullName: profile.name || username,
        profilePictureUrl: profile.avatar || null,
        authProvider: provider.providerCode,
      },
      account: accountData,
    });

    const user = await oauthRepository.findUserById(userId);
    await audit({ userId, action: 'OAUTH_REGISTER', status: 'SUCCESS', ipAddress: meta.ip, userAgent: meta.userAgent, detail: `Register via ${provider.providerCode}` });
    await authRepository.resetFailedAttempts(userId, meta.ip);
    return { ...(await issueTokens(user, meta)), isNewUser: true };
  };

  // ---------- Flow: link ke user yang sedang login ----------
  const linkToUser = async (provider, userId, profile, raw, tokens, meta) => {
    const accountData = buildAccountData(provider, profile, raw, tokens);

    const byProviderUser = await oauthRepository.findAccountByProviderUser(provider.providerId, accountData.providerUserId);
    if (byProviderUser && byProviderUser.userId !== userId)
      throw new AppError('Akun provider ini sudah terhubung ke user lain', 409);

    const byUser = await oauthRepository.findAccountByUserProvider(userId, provider.providerId);
    if (byUser && byUser.providerUserId !== accountData.providerUserId)
      throw new AppError(`User ini sudah terhubung dengan akun ${provider.providerName} yang berbeda`, 409);

    if (byUser) await oauthRepository.updateAccount(byUser.oauthAccountId, accountData);
    else await oauthRepository.createAccount({ ...accountData, userId });

    await audit({ userId, action: 'OAUTH_LINK', status: 'SUCCESS', ipAddress: meta.ip, userAgent: meta.userAgent, detail: `Link ${provider.providerCode}` });
    return { linked: true, provider: provider.providerCode, providerEmail: accountData.providerEmail };
  };

  return {
    // GET /providers
    async listProviders() {
      return oauthRepository.listActiveProviders();
    },

    // GET /:provider/authorize  &  GET /:provider/link (userId terisi)
    async startAuthorization({ provider: providerCode, redirectAfter, userId = null }, meta = {}) {
      const provider = await getProvider(providerCode);

      const stateValue = cryptoHelper.randomToken(32);
      const usePkce = !NO_PKCE_PROVIDERS.has(providerCode);
      const codeVerifier = usePkce ? cryptoHelper.randomToken(64) : null; // 86 karakter (PKCE: 43-128)
      const codeChallenge = usePkce ? cryptoHelper.sha256Base64Url(codeVerifier) : null;

      await oauthRepository.createState({
        stateValue, codeVerifier, codeChallenge, providerCode,
        redirectAfter: sanitizeRedirect(redirectAfter),
        deviceInfo: meta.userAgent, ipAddress: meta.ip, userId,
        expiresAt: new Date(Date.now() + STATE_TTL_MIN * 60 * 1000),
      });

      const params = new URLSearchParams({
        response_type: 'code',
        client_id: provider.clientId,
        redirect_uri: provider.redirectUri,
        scope: provider.scope,
        state: stateValue,
      });
      if (usePkce) {
        params.set('code_challenge', codeChallenge);
        params.set('code_challenge_method', 'S256');
      }
      if (providerCode === 'google') {
        params.set('access_type', 'offline');
        params.set('prompt', 'select_account'); // selalu tampilkan pemilih akun Google
      }

      return { provider: providerCode, state: stateValue, authorizationUrl: `${provider.authorizationUrl}?${params}` };
    },

    // GET|POST /:provider/callback
    async handleCallback({ provider: providerCode, code, state, error, error_description: errorDescription }, meta = {}) {
      const fail = async (message, status, userId = null) => {
        await audit({ userId, action: 'OAUTH_CALLBACK_FAILED', status: 'FAILED', ipAddress: meta.ip, userAgent: meta.userAgent, detail: `${providerCode}: ${message}`.slice(0, 1000) });
        throw new AppError(message, status);
      };

      // State dikonsumsi dulu (sekali pakai), baik sukses maupun gagal
      const stored = await oauthRepository.consumeState(state, providerCode);
      if (!stored) return fail('State tidak valid atau sudah kedaluwarsa. Ulangi proses login.', 400);

      if (error) return fail(`Provider menolak otorisasi: ${errorDescription || error}`, 400, stored.userId);

      try {
        const provider = await getProvider(providerCode);
        const tokens = await exchangeCode(provider, code, stored.codeVerifier);
        const { profile, raw } = await fetchProfile(provider, tokens.access_token);

        const result = stored.userId
          ? await linkToUser(provider, stored.userId, profile, raw, tokens, meta)
          : await loginOrRegister(provider, profile, raw, tokens, meta);

        return { ...result, redirectAfter: stored.redirectAfter || null };
      } catch (err) {
        if (err instanceof AppError) {
          await audit({ userId: stored.userId, action: 'OAUTH_CALLBACK_FAILED', status: 'FAILED', ipAddress: meta.ip, userAgent: meta.userAgent, detail: `${providerCode}: ${err.message}`.slice(0, 1000) });
          throw err;
        }
        // Error Sequelize: pesan asli ada di err.parent / err.errors, bukan di err.message
        logger.error({
          err,
          providerCode,
          dbMessage: err.parent && err.parent.message,
          dbDetail: err.parent && err.parent.detail,
          validation: err.errors && err.errors.map((e) => `${e.path}: ${e.message}`),
        }, 'OAuth callback error');
        return fail('Terjadi kesalahan saat memproses login OAuth', 500, stored.userId);
      }
    },

    // GET /accounts
    async listAccounts(userId) {
      const [accounts, user] = await Promise.all([
        oauthRepository.findAccountsByUser(userId),
        oauthRepository.findUserById(userId),
      ]);
      if (!user) throw new AppError('User tidak ditemukan', 404);
      return { accounts, hasPassword: user.hasPassword };
    },

    // DELETE /:provider
    async unlink({ userId, provider: providerCode }, meta = {}) {
      const user = await oauthRepository.findUserById(userId);
      if (!user) throw new AppError('User tidak ditemukan', 404);

      const total = await oauthRepository.countAccountsByUser(userId);
      if (!user.hasPassword && total <= 1)
        throw new AppError('Set password dulu sebelum melepas satu-satunya metode login.', 400);

      const deleted = await oauthRepository.deleteAccount(userId, providerCode);
      if (!deleted) throw new AppError(`Akun ${providerCode} tidak terhubung`, 404);

      await audit({ userId, action: 'OAUTH_UNLINK', status: 'SUCCESS', ipAddress: meta.ip, userAgent: meta.userAgent, detail: `Unlink ${providerCode}` });
      return { message: `Akun ${providerCode} berhasil dilepas` };
    },
  };
};

module.exports = createOauthService;