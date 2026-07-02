const Comment = require("../models/Comment");
const Article = require("../models/Article");
const Notification = require("../models/Notification");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");

// @desc    Get my own comments, across all articles (User)
// @route   GET /api/v1/comments/mine
const getMyComments = asyncHandler(async (req, res) => {
  const comments = await Comment.find({ user: req.user._id })
    .populate("user", "name avatar")
    .populate("article", "title slug")
    .sort("-createdAt");

  res.status(200).json(new ApiResponse(200, comments, "My comments fetched"));
});

// @desc    Get comments for an article (Public)
// @route   GET /api/v1/comments/article/:articleId
const getCommentsForArticle = asyncHandler(async (req, res) => {
  const comments = await Comment.find({ article: req.params.articleId, isApproved: true })
    .populate("user", "name avatar")
    .sort("-createdAt");

  res.status(200).json(new ApiResponse(200, comments, "Comments fetched"));
});

// @desc    Add comment (User)
// @route   POST /api/v1/comments
const createComment = asyncHandler(async (req, res) => {
  const { content, article, parentComment } = req.body;

  const articleDoc = await Article.findById(article);
  if (!articleDoc) throw new ApiError(404, "Article not found");

  const comment = await Comment.create({
    content,
    article,
    parentComment: parentComment || null,
    user: req.user._id,
  });

  await comment.populate("user", "name avatar");

  if (articleDoc.author.toString() !== req.user._id.toString()) {
    await Notification.create({
      recipient: articleDoc.author,
      type: "new_comment",
      message: `${req.user.name} commented on your article "${articleDoc.title}"`,
      relatedArticle: articleDoc._id,
    });
  }

  res.status(201).json(new ApiResponse(201, comment, "Comment added"));
});

// @desc    Delete own comment (User) / any comment (Admin)
// @route   DELETE /api/v1/comments/:id
const deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) throw new ApiError(404, "Comment not found");

  const isOwner = comment.user.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "admin") {
    throw new ApiError(403, "You can only delete your own comments");
  }

  await comment.deleteOne();
  res.status(200).json(new ApiResponse(200, null, "Comment deleted"));
});

// @desc    Get all comments (Admin - moderation)
// @route   GET /api/v1/comments/admin/all
const getAllCommentsAdmin = asyncHandler(async (req, res) => {
  const comments = await Comment.find()
    .populate("user", "name email")
    .populate("article", "title slug")
    .sort("-createdAt");

  res.status(200).json(new ApiResponse(200, comments, "All comments fetched"));
});

// @desc    Approve/hide comment (Admin)
// @route   PATCH /api/v1/comments/:id/moderate
const moderateComment = asyncHandler(async (req, res) => {
  const { isApproved } = req.body;
  const comment = await Comment.findByIdAndUpdate(
    req.params.id,
    { isApproved },
    { new: true }
  );
  if (!comment) throw new ApiError(404, "Comment not found");
  res.status(200).json(new ApiResponse(200, comment, "Comment moderation updated"));
});

module.exports = {
  getCommentsForArticle,
  createComment,
  deleteComment,
  getAllCommentsAdmin,
  moderateComment,
  getMyComments,
};
