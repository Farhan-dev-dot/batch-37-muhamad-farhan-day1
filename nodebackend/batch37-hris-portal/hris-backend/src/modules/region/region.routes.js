// src/modules/region/region.route.js
const express = require('express');

const RegionRepository = require('./region.repository');
const createRegionService = require('./region.service');
const createRegionController = require('./region.controller');
const schemas = require('./region.validator');

const AuthRepository = require('../auth/auth.repository');
const createAuthenticate = require('../../shared/middlewares/authenticate');
const authorize = require('../../shared/middlewares/authorize');
const validate = require('../../shared/middlewares/validate');

// Dependency Injection: Repository -> Service -> Controller
const regionService = createRegionService(RegionRepository);
const regionController = createRegionController(regionService);
//const authenticate = createAuthenticate(AuthRepository);

const router = express.Router();
//router.use(authenticate);

router.get('/',  validate({ query: schemas.listRegionsQuery }), regionController.getAll);
router.get('/:id',  validate({ params: schemas.regionIdParam }), regionController.getById);
router.post('/',  validate({ body: schemas.createRegionSchema }), regionController.create);

// {{base_dev_url}}/api/region/6
router.put('/:id',validate({ params: schemas.regionIdParam, body: schemas.updateRegionSchema }),regionController.update);
router.delete('/:id',  validate({ params: schemas.regionIdParam }), regionController.remove);

/* router.get('/', authorize('region:read'), validate({ query: schemas.listRegionsQuery }), regionController.getAll);
router.get('/:id', authorize('region:read'), validate({ params: schemas.regionIdParam }), regionController.getById);
router.post('/', authorize('region:write'), validate({ body: schemas.createRegionSchema }), regionController.create);
router.put(
  '/:id',
  authorize('region:write'),
  validate({ params: schemas.regionIdParam, body: schemas.updateRegionSchema }),
  regionController.update
);
router.delete('/:id', authorize('region:delete'), validate({ params: schemas.regionIdParam }), regionController.remove); */

module.exports = router;