// src/modules/oauth/oauth.controller.js
const response = require('../../shared/utils/response');
const asyncHandler = require('../../shared/utils/asyncHandler');

const getMeta = (req) => ({
  ip: req.ip || req.headers['x-forwarded-for'] || 'unknown',
  userAgent: req.headers['user-agent'] || 'unknown',
});

const createOauthController = (oauthService) => ({
  providers: asyncHandler(async (req, res) => {
    const data = await oauthService.listProviders();
    response.success(res, data);
  }),

  // ?redirect=true -> 302 langsung ke provider, selain itu JSON { authorizationUrl }
  authorize: asyncHandler(async (req, res) => {
    const data = await oauthService.startAuthorization(
      { provider: req.params.provider, redirectAfter: req.query.redirectAfter },
      getMeta(req)
    );
    if (req.query.redirect === 'true') return res.redirect(data.authorizationUrl);
    return response.success(res, data, 'Redirect user ke authorizationUrl');
  }),

  // Perlu login: hubungkan provider ke akun yang sedang aktif
  link: asyncHandler(async (req, res) => {
    const data = await oauthService.startAuthorization(
      { provider: req.params.provider, redirectAfter: req.query.redirectAfter, userId: req.user.userId },
      getMeta(req)
    );
    if (req.query.redirect === 'true') return res.redirect(data.authorizationUrl);
    return response.success(res, data, 'Redirect user ke authorizationUrl');
  }),

  // GET (provider redirect browser) dan POST (SPA kirim code+state) 
  callback: asyncHandler(async (req, res) => {
    const data = await oauthService.handleCallback(
      { provider: req.params.provider, ...req.query, ...req.body },
      getMeta(req)
    );
    response.success(res, data, data.linked ? 'Akun berhasil dihubungkan' : 'Login OAuth berhasil');
  }),

  accounts: asyncHandler(async (req, res) => {
    const data = await oauthService.listAccounts(req.user.userId);
    response.success(res, data);
  }),

  unlink: asyncHandler(async (req, res) => {
    const data = await oauthService.unlink({ userId: req.user.userId, provider: req.params.provider }, getMeta(req));
    response.success(res, data, data.message);
  }),
});

module.exports = createOauthController;