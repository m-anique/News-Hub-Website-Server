const Bookmark = require("../models/Bookmark");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");

// @desc    Get my bookmarks (User)
// @route   GET /api/v1/bookmarks
const getMyBookmarks = asyncHandler(async (req, res) => {
  const bookmarks = await Bookmark.find({ user: req.user._id }).populate({
    path: "article",
    populate: [
      { path: "author", select: "name avatar" },
      { path: "category", select: "name slug" },
    ],
  });

  res.status(200).json(new ApiResponse(200, bookmarks, "Bookmarks fetched"));
});

// @desc    Add bookmark (User)
// @route   POST /api/v1/bookmarks/:articleId
const addBookmark = asyncHandler(async (req, res) => {
  const existing = await Bookmark.findOne({ user: req.user._id, article: req.params.articleId });
  if (existing) throw new ApiError(409, "Article already bookmarked");

  const bookmark = await Bookmark.create({ user: req.user._id, article: req.params.articleId });
  res.status(201).json(new ApiResponse(201, bookmark, "Article bookmarked"));
});

// @desc    Remove bookmark (User)
// @route   DELETE /api/v1/bookmarks/:articleId
const removeBookmark = asyncHandler(async (req, res) => {
  const bookmark = await Bookmark.findOneAndDelete({
    user: req.user._id,
    article: req.params.articleId,
  });
  if (!bookmark) throw new ApiError(404, "Bookmark not found");
  res.status(200).json(new ApiResponse(200, null, "Bookmark removed"));
});

module.exports = { getMyBookmarks, addBookmark, removeBookmark };
