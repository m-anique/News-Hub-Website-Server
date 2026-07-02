const express = require("express");
const router = express.Router();

const { getSettings, updateSettings } = require("../controllers/settings.controller");
const { protect } = require("../middlewares/auth.middleware");
const { restrictTo } = require("../middlewares/role.middleware");

router.get("/", getSettings);
router.patch("/", protect, restrictTo("admin"), updateSettings);

module.exports = router;
