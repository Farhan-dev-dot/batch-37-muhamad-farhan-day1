// src/modules/auth/auth.routes.js
const express = require('express');

const AuthRepository = require('./auth.repository');
const createAuthService = require('./auth.service');
const createAuthController = require('./auth.controller');
const schemas = require('./auth.validator');

const validate = require('../../shared/middlewares/validate');
const createAuthenticate = require('../../shared/middlewares/authenticate');
const authorize = require('../../shared/middlewares/authorize');

// Dependency Injection: Repository -> Service -> Controller
const authService = createAuthService(AuthRepository);
const authController = createAuthController(authService);
const authenticate = createAuthenticate(AuthRepository);

const router = express.Router();

// Public
router.post('/signup', validate(schemas.signupSchema), authController.signup);
router.post('/otp/send', validate(schemas.sendOtpSchema), authController.sendOtp);
router.post('/otp/verify', validate(schemas.verifyOtpSchema), authController.verifyOtp);
router.post('/login', validate(schemas.loginSchema), authController.login);
router.post('/refresh', validate(schemas.refreshSchema), authController.refresh);

// Protected
router.post('/logout', authenticate, validate(schemas.logoutSchema), authController.logout);
router.get('/me', authenticate, authController.me);
router.get('/users', authenticate, authorize('user:read'), validate(schemas.listUsersQuery, 'query'), authController.getUsers);

module.exports = router;
