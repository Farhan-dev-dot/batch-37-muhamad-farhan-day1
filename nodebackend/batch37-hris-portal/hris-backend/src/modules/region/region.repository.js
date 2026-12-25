// src/modules/region/region.repository.js
const { Op } = require('sequelize');
const { Region, Country } = require('../../database/models');

const RegionRepository = {
  
  findAll({ page, limit, search, sortBy, order }) {
    const where = {};
    if (search) where.region_name = { [Op.iLike]: `%${search}%` };

    return Region.findAndCountAll({
      where,
      limit,
      offset: (page - 1) * limit,
      order: [[sortBy, order.toUpperCase()]],
      raw: true,
    });
  },

  findById: (regionId) => Region.findByPk(regionId, { raw: true }),

  async create(data) {
    const region = await Region.create(data);
    return region.get({ plain: true });
  },

  async update(regionId, data) {
    await Region.update(data, { where: { region_id: regionId } });
  },

  async remove(regionId) {
    await Region.destroy({ where: { region_id: regionId } });
  },

  countCountries: (regionId) => Country.count({ where: { region_id: regionId } }),

  findByIdWithCountries: (regionId) =>
    Region.findByPk(regionId, {
      include: [{ model: Country, as: 'countries', attributes: ['country_id', 'country_name'] }],// join one2many
      order: [[{ model: Country, as: 'countries' }, 'country_name', 'ASC']], //order by apa?
    }),
};

module.exports = RegionRepository;