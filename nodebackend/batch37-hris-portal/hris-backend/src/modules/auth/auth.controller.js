// src/modules/auth/auth.controller.js
const response = require("../../shared/utils/response");
const asyncHandler = require("../../shared/utils/asyncHandler");

const getMeta = (req) => ({
  ip: req.ip || req.headers["x-forwarded-for"] || "unknown",
  userAgent: req.headers["user-agent"] || "unknown",
});

const createAuthController = (authService) => ({
  signup: asyncHandler(async (req, res) => {
    const data = await authService.signup(req.body, getMeta(req));
    response.success(
      res,
      data,
      "Registrasi berhasil. Cek email untuk kode OTP.",
      201,
    );
  }),

  sendOtp: asyncHandler(async (req, res) => {
    const data = await authService.sendOtp(req.body, getMeta(req));
    response.success(res, data, data.message);
  }),

  verifyOtp: asyncHandler(async (req, res) => {
    const data = await authService.verifyOtp(req.body, getMeta(req));
    response.success(res, data, data.message);
  }),

  login: asyncHandler(async (req, res) => {
    const data = await authService.login(req.body, getMeta(req));
    response.success(res, data, "Login berhasil");
  }),

  refresh: asyncHandler(async (req, res) => {
    const data = await authService.refreshToken(req.body, getMeta(req));
    response.success(res, data, "Token diperbarui");
  }),

  logout: asyncHandler(async (req, res) => {
    const data = await authService.logout(
      { userId: req.user.userId },
      getMeta(req),
    );
    response.success(res, data, data.message);
  }),

  me: asyncHandler(async (req, res) => {
    const data = await authService.me(req.user.userId);
    response.success(res, data);
  }),

  getUsers: asyncHandler(async (req, res) => {
    const data = await authService.getUsers(req.query);
    response.success(res, data);
  }),
});

module.exports = createAuthController;
