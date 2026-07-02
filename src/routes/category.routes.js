const express = require("express");
const router = express.Router();

const {
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/category.controller");

const { protect } = require("../middlewares/auth.middleware");
const { restrictTo } = require("../middlewares/role.middleware");
const validate = require("../middlewares/validate.middleware");
const { createCategoryValidator } = require("../validators/category.validator");

router.get("/", getAllCategories);

router.use(protect, restrictTo("admin"));
router.post("/", createCategoryValidator, validate, createCategory);
router.patch("/:id", updateCategory);
router.delete("/:id", deleteCategory);

module.exports = router;
