// src/shared/middlewares/errorHandler.js
const {
  UniqueConstraintError,
  ForeignKeyConstraintError,
  ValidationError,
} = require("sequelize");
const AppError = require("../utils/AppError");
const logger = require("../../config/logger");
const config = require("../../config");

const normalize = (err) => {
  if (err instanceof AppError) return err;

  if (err instanceof UniqueConstraintError) {
    // TEMP DEBUG: detail constraint unik (hapus setelah selesai investigasi)
    logger.error(
      {
        constraint: err.errors?.[0]?.original?.constraint,
        fields: err.fields,
        value: err.errors?.[0]?.value,
        parentDetail: err.parent?.detail,
        parentSqlMessage: err.parent?.sqlMessage,
        parentSql: err.parent?.sql,
        parentTable: err.parent?.table,
        insertValues: err.errors?.[0]?.instance?.dataValues,
      },
      "UniqueConstraintError detail",
    );
    return new AppError("Data sudah ada (duplikat)", 409);
  }
  if (err instanceof ForeignKeyConstraintError)
    return new AppError("Data terkait tidak valid", 409);
  if (err instanceof ValidationError)
    return new AppError(
      "Validasi gagal",
      422,
      err.errors.map((e) => e.message),
    );
  if (err.type === "entity.parse.failed")
    return new AppError("JSON tidak valid", 400);
  return err;
};

// eslint-disable-next-line no-unused-vars
module.exports = (err, req, res, next) => {
  const e = normalize(err);
  const operational = e instanceof AppError;
  const status = operational ? e.statusCode : 500;

  if (!operational || status >= 500) logger.error({ err }, "Unhandled error");

  res.status(status).json({
    success: false,
    message:
      operational || !config.isProd
        ? e.message
        : "Terjadi kesalahan pada server",
    ...(operational && e.errors ? { errors: e.errors } : {}),
    ...(!config.isProd && !operational ? { stack: e.stack } : {}),
  });
};
