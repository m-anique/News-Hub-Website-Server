const Article = require("../models/Article");
const User = require("../models/User");
const Comment = require("../models/Comment");
const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");

// @desc    Admin dashboard summary
// @route   GET /api/v1/dashboard/admin
const getAdminDashboard = asyncHandler(async (req, res) => {
  const [totalUsers, totalAuthors, totalArticles, published, pending, draft, rejected, totalComments] =
    await Promise.all([
      User.countDocuments({ role: "user" }),
      User.countDocuments({ role: "author" }),
      Article.countDocuments(),
      Article.countDocuments({ status: "published" }),
      Article.countDocuments({ status: "pending" }),
      Article.countDocuments({ status: "draft" }),
      Article.countDocuments({ status: "rejected" }),
      Comment.countDocuments(),
    ]);

  const recentPending = await Article.find({ status: "pending" })
    .populate("author", "name")
    .sort("-createdAt")
    .limit(5);

  res.status(200).json(
    new ApiResponse(
      200,
      {
        totalUsers,
        totalAuthors,
        totalArticles,
        articlesByStatus: { published, pending, draft, rejected },
        totalComments,
        recentPending,
      },
      "Admin dashboard data fetched"
    )
  );
});

// @desc    Author dashboard summary
// @route   GET /api/v1/dashboard/author
const getAuthorDashboard = asyncHandler(async (req, res) => {
  const authorId = req.user._id;

  const [total, published, pending, draft, rejected] = await Promise.all([
    Article.countDocuments({ author: authorId }),
    Article.countDocuments({ author: authorId, status: "published" }),
    Article.countDocuments({ author: authorId, status: "pending" }),
    Article.countDocuments({ author: authorId, status: "draft" }),
    Article.countDocuments({ author: authorId, status: "rejected" }),
  ]);

  const totalViewsAgg = await Article.aggregate([
    { $match: { author: authorId, status: "published" } },
    { $group: { _id: null, totalViews: { $sum: "$views" } } },
  ]);

  const recentArticles = await Article.find({ author: authorId })
    .sort("-createdAt")
    .limit(5)
    .populate("category", "name");

  res.status(200).json(
    new ApiResponse(
      200,
      {
        articlesByStatus: { total, published, pending, draft, rejected },
        totalViews: totalViewsAgg[0]?.totalViews || 0,
        recentArticles,
      },
      "Author dashboard data fetched"
    )
  );
});

module.exports = { getAdminDashboard, getAuthorDashboard };
