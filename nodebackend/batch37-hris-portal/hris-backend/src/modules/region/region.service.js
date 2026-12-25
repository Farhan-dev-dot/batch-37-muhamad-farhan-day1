// src/modules/region/region.service.js
const AppError = require('../../shared/utils/AppError');


// Factory + Dependency Injection
const createRegionService = (regionRepository) => {

  const findOrFail = async (regionId) => {
    const region = await regionRepository.findById(regionId);
    if (!region) throw new AppError('Region tidak ditemukan', 404);
    return region;
  };

  return {
    async getRegions(query) {
      const { rows, count } = await regionRepository.findAll(query);
      const { page, limit } = query;
      const totalPages = Math.ceil(count / limit);
      return {
        data: rows,
        pagination: { page, limit, total: count, totalPages, hasNext: page < totalPages, hasPrev: page > 1 },
      };
    },

    //getRegionById: findOrFail,

    createRegion: (data) => regionRepository.create(data),

    async updateRegion(regionId, data) {
      await findOrFail(regionId);
      await regionRepository.update(regionId, data);
      return findOrFail(regionId);
    },

    async deleteRegion(regionId) {
      await findOrFail(regionId);
      const used = await regionRepository.countCountries(regionId);
      if (used) throw new AppError(`Region masih dipakai oleh ${used} country`, 409);
      await regionRepository.remove(regionId);
    },

    async getRegionById(regionId) {
      const region = await regionRepository.findByIdWithCountries(regionId);
      if (!region) throw new AppError('Region tidak ditemukan', 404);
      return region;
    },
  };
};

module.exports = createRegionService;