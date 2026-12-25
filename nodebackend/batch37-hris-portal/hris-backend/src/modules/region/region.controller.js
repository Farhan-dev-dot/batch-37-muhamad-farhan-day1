// src/modules/region/region.controller.js
const { response } = require('../../shared/utils/response');
const asyncHandler = require('../../shared/utils/asyncHandler');

const createRegionController = (regionService) => ({
  getAll: asyncHandler(async (req, res) => {
    const { data, pagination } = await regionService.getRegions(req.validated.query);
    response.paginate(res, data, pagination);
  }),

  getById: asyncHandler(async (req, res) => {
    const data = await regionService.getRegionById(req.validated.params.id);
    response.success(res, data);
  }),

  create: asyncHandler(async (req, res) => {
    const data = await regionService.createRegion(req.validated.body);
    response.success(res, data, 'Region berhasil dibuat', 201);
  }),

  update: asyncHandler(async (req, res) => {
    const data = await regionService.updateRegion(req.validated.params.id, req.validated.body);
    response.success(res, data, 'Region berhasil diperbarui');
  }),

  remove: asyncHandler(async (req, res) => {
    await regionService.deleteRegion(req.validated.params.id);
    response.success(res, null, 'Region berhasil dihapus');
  }),
});

module.exports = createRegionController;