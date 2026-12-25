// src/server.js
process.env.TZ = "UTC";

const app = require("./app");
const config = require("./config");
const logger = require("./config/logger");
const { sequelize } = require("./database/models");

const start = async () => {
  await sequelize.authenticate(); // raise failed jika koneksi ke db gagal
  logger.info("Database connected");
  console.log(
    "ENC KEY length:",
    ((config.oauth && config.oauth.encryptionKey) || "").length,
  ); // harus 64

  const server = app.listen(config.port, () =>
    logger.info(`Server running on port ${config.port}`),
  );

  const shutdown = (signal) => {
    logger.info(`${signal} diterima, menutup server...`);
    server.close(async () => {
      await sequelize.close();
      process.exit(0);
    });
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
};

start().catch((err) => {
  logger.error({ err }, "Gagal start server");
  process.exit(1);
});
