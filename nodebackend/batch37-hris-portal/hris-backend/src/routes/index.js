// src/routes/index.js
const router = require("express").Router();

router.get("/health", (req, res) => res.json({ status: "ok" }));
router.use("/auth/oauth", require("../modules/oauth"));
router.use("/auth", require("../modules/auth"));
router.use("/region", require("../modules/region"));
router.use("/departments", require("../modules/departments"));
router.use("/employees", require("../modules/employees"));

module.exports = router;
