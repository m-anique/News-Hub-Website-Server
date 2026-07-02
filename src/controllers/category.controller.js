const Category = require("../models/Category");
const Article = require("../models/Article");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");

// @desc    Get all categories (Public)
// @route   GET /api/v1/categories
const getAllCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort("name");
  res.status(200).json(new ApiResponse(200, categories, "Categories fetched"));
});

// @desc    Create category (Admin)
// @route   POST /api/v1/categories
const createCategory = asyncHandler(async (req, res) => {
  const { name, description } = req.body;

  const existing = await Category.findOne({ name });
  if (existing) throw new ApiError(409, "Category already exists");

  const category = await Category.create({ name, description });
  res.status(201).json(new ApiResponse(201, category, "Category created"));
});

// @desc    Update category (Admin)
// @route   PATCH /api/v1/categories/:id
const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!category) throw new ApiError(404, "Category not found");
  res.status(200).json(new ApiResponse(200, category, "Category updated"));
});

// @desc    Delete category (Admin)
// @route   DELETE /api/v1/categories/:id
const deleteCategory = asyncHandler(async (req, res) => {
  const inUse = await Article.exists({ category: req.params.id });
  if (inUse) {
    throw new ApiError(400, "Cannot delete category that has articles assigned to it");
  }

  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new ApiError(404, "Category not found");

  res.status(200).json(new ApiResponse(200, null, "Category deleted"));
});

module.exports = { getAllCategories, createCategory, updateCategory, deleteCategory };
