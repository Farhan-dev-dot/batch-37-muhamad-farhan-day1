// src/modules/oauth/oauth.routes.js
const express = require('express');

const AuthRepository = require('../auth/auth.repository'); // dipakai authenticate + issue token
const OauthRepository = require('./oauth.repository');
const createOauthService = require('./oauth.service');
const createOauthController = require('./oauth.controller');
const schemas = require('./oauth.validator');

const validate = require('../../shared/middlewares/validate');
const createAuthenticate = require('../../shared/middlewares/authenticate');

// Dependency Injection: Repository -> Service -> Controller
const oauthService = createOauthService(OauthRepository, AuthRepository);
const oauthController = createOauthController(oauthService);
const authenticate = createAuthenticate(AuthRepository);

const router = express.Router();

// Public (urutan penting: path statis sebelum /:provider/...)
router.get('/providers', oauthController.providers);

// Protected
router.get('/accounts', authenticate, oauthController.accounts);
router.get('/:provider/link', authenticate, validate(schemas.providerParam, 'params'), validate(schemas.authorizeQuery, 'query'), oauthController.link);
router.delete('/:provider', authenticate, validate(schemas.providerParam, 'params'), oauthController.unlink);

// Public: login/register via provider
router.get('/:provider/authorize', validate(schemas.providerParam, 'params'), validate(schemas.authorizeQuery, 'query'), oauthController.authorize);
router.get('/:provider/callback', validate(schemas.providerParam, 'params'), validate(schemas.callbackSchema, 'query'), oauthController.callback);
router.post('/:provider/callback', validate(schemas.providerParam, 'params'), validate(schemas.callbackSchema), oauthController.callback);

module.exports = router;