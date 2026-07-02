const User = require("../models/User");
const Article = require("../models/Article");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const ApiFeatures = require("../utils/apiFeatures");

// @desc    Get public list of authors (name, avatar, bio, published article count)
// @route   GET /api/v1/users/authors
const getPublicAuthors = asyncHandler(async (req, res) => {
  const features = new ApiFeatures(
    User.find({ role: { $in: ["author", "admin"] }, isActive: true }).select(
      "name avatar bio role createdAt"
    ),
    req.query
  )
    .search(["name"])
    .sort()
    .paginate();

  const authors = await features.query;

  const counts = await Article.aggregate([
    { $match: { status: "published", author: { $in: authors.map((a) => a._id) } } },
    { $group: { _id: "$author", count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));

  const authorsWithCounts = authors.map((a) => ({
    _id: a._id,
    name: a.name,
    avatar: a.avatar,
    bio: a.bio,
    role: a.role,
    createdAt: a.createdAt,
    articleCount: countMap.get(a._id.toString()) || 0,
  }));

  res.status(200).json(new ApiResponse(200, { authors: authorsWithCounts }, "Authors fetched"));
});

// @desc    Get a single public author profile by id
// @route   GET /api/v1/users/authors/:id
const getPublicAuthorProfile = asyncHandler(async (req, res) => {
  const author = await User.findOne({
    _id: req.params.id,
    role: { $in: ["author", "admin"] },
    isActive: true,
  }).select("name avatar bio role createdAt");

  if (!author) throw new ApiError(404, "Author not found");

  const articleCount = await Article.countDocuments({ author: author._id, status: "published" });

  res.status(200).json(
    new ApiResponse(
      200,
      {
        _id: author._id,
        name: author.name,
        avatar: author.avatar,
        bio: author.bio,
        role: author.role,
        createdAt: author.createdAt,
        articleCount,
      },
      "Author fetched"
    )
  );
});

// @desc    Update own profile
// @route   PATCH /api/v1/users/profile
const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = ["name", "bio"];
  const updates = {};

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  if (req.file) {
    updates.avatar = `/uploads/${req.file.filename}`;
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  res.status(200).json(new ApiResponse(200, user, "Profile updated successfully"));
});

// @desc    Get all users (Admin)
// @route   GET /api/v1/users
const getAllUsers = asyncHandler(async (req, res) => {
  const features = new ApiFeatures(User.find(), req.query)
    .filter()
    .search(["name", "email"])
    .sort()
    .limitFields()
    .paginate();

  const users = await features.query;
  const total = await User.countDocuments();

  res.status(200).json(
    new ApiResponse(200, { users, total, page: features.pagination.page, limit: features.pagination.limit }, "Users fetched")
  );
});

// @desc    Get single user (Admin)
// @route   GET /api/v1/users/:id
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, "User not found");
  res.status(200).json(new ApiResponse(200, user, "User fetched"));
});

// @desc    Update user role / status (Admin)
// @route   PATCH /api/v1/users/:id
const updateUser = asyncHandler(async (req, res) => {
  const allowedFields = ["role", "isActive", "name"];
  const updates = {};

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const user = await User.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  if (!user) throw new ApiError(404, "User not found");

  res.status(200).json(new ApiResponse(200, user, "User updated successfully"));
});

// @desc    Delete user (Admin)
// @route   DELETE /api/v1/users/:id
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) throw new ApiError(404, "User not found");
  res.status(200).json(new ApiResponse(200, null, "User deleted successfully"));
});

// @desc    Promote a user to author (Admin)
// @route   PATCH /api/v1/users/:id/make-author
const makeAuthor = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role: "author" },
    { new: true }
  );
  if (!user) throw new ApiError(404, "User not found");
  res.status(200).json(new ApiResponse(200, user, "User promoted to author"));
});

module.exports = {
  getPublicAuthors,
  getPublicAuthorProfile,
  updateProfile,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  makeAuthor,
};
