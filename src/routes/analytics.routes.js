const express = require("express");
const router = express.Router();

const {
  getArticlesOverTime,
  getTopArticles,
  getUsersOverTime,
  getCategoryDistribution,
} = require("../controllers/analytics.controller");

const { protect } = require("../middlewares/auth.middleware");
const { restrictTo } = require("../middlewares/role.middleware");

router.use(protect, restrictTo("admin"));

router.get("/articles-over-time", getArticlesOverTime);
router.get("/top-articles", getTopArticles);
router.get("/users-over-time", getUsersOverTime);
router.get("/category-distribution", getCategoryDistribution);

module.exports = router;
