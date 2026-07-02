const Article = require("../models/Article");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");

// @desc    Articles published per month (last 6 months) - Admin
// @route   GET /api/v1/analytics/articles-over-time
const getArticlesOverTime = asyncHandler(async (req, res) => {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const data = await Article.aggregate([
    { $match: { status: "published", publishedAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: { year: { $year: "$publishedAt" }, month: { $month: "$publishedAt" } },
        count: { $sum: 1 },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ]);

  res.status(200).json(new ApiResponse(200, data, "Articles over time fetched"));
});

// @desc    Top 5 most viewed published articles - Admin
// @route   GET /api/v1/analytics/top-articles
const getTopArticles = asyncHandler(async (req, res) => {
  const articles = await Article.find({ status: "published" })
    .sort("-views")
    .limit(5)
    .select("title slug views likes")
    .populate("author", "name");

  res.status(200).json(new ApiResponse(200, articles, "Top articles fetched"));
});

// @desc    New user signups per month (last 6 months) - Admin
// @route   GET /api/v1/analytics/users-over-time
const getUsersOverTime = asyncHandler(async (req, res) => {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const data = await User.aggregate([
    { $match: { createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
        count: { $sum: 1 },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ]);

  res.status(200).json(new ApiResponse(200, data, "User signups over time fetched"));
});

// @desc    Article counts grouped by category - Admin
// @route   GET /api/v1/analytics/category-distribution
const getCategoryDistribution = asyncHandler(async (req, res) => {
  const data = await Article.aggregate([
    { $match: { status: "published" } },
    { $group: { _id: "$category", count: { $sum: 1 } } },
    {
      $lookup: {
        from: "categories",
        localField: "_id",
        foreignField: "_id",
        as: "category",
      },
    },
    { $unwind: "$category" },
    { $project: { _id: 0, category: "$category.name", count: 1 } },
  ]);

  res.status(200).json(new ApiResponse(200, data, "Category distribution fetched"));
});

module.exports = {
  getArticlesOverTime,
  getTopArticles,
  getUsersOverTime,
  getCategoryDistribution,
};
