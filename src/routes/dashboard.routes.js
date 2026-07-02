const express = require("express");
const router = express.Router();

const { getAdminDashboard, getAuthorDashboard } = require("../controllers/dashboard.controller");
const { protect } = require("../middlewares/auth.middleware");
const { restrictTo } = require("../middlewares/role.middleware");

router.use(protect);

router.get("/admin", restrictTo("admin"), getAdminDashboard);
router.get("/author", restrictTo("author"), getAuthorDashboard);

module.exports = router;
