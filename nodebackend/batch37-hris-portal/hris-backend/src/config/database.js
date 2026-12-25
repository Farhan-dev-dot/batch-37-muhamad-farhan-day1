// src/config/database.js
const { Sequelize } = require('sequelize');
const config = require('./index');
const logger = require('./logger');

const sequelize = new Sequelize(config.databaseUrl, {
  dialect: 'postgres',
  timezone: '+00:00', // kolom TIMESTAMP di DDL tanpa timezone -> simpan sebagai UTC
  logging: config.isProd ? false : (sql) => logger.debug(sql),
  pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
  define: {
    underscored: true,     // userId <-> user_id, createdAt <-> created_at
    freezeTableName: true, // nama tabel persis seperti di DDL
  },
});

module.exports = sequelize;
