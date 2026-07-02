const Article = require("../models/Article");
const Category = require("../models/Category");
const Notification = require("../models/Notification");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const ApiFeatures = require("../utils/apiFeatures");

// @desc    Create article (Author)
// @route   POST /api/v1/articles
const createArticle = asyncHandler(async (req, res) => {
  const { title, content, excerpt, category, tags } = req.body;

  const articleData = {
    title,
    content,
    excerpt,
    category,
    author: req.user._id,
    tags: tags ? tags.split(",").map((t) => t.trim()) : [],
    status: "draft",
  };

  if (req.file) {
    articleData.featuredImage = `/uploads/${req.file.filename}`;
  }

  const article = await Article.create(articleData);
  res.status(201).json(new ApiResponse(201, article, "Article created as draft"));
});

// @desc    Get all published articles (Public) - pagination/filter/search/sort
// @route   GET /api/v1/articles
const getPublishedArticles = asyncHandler(async (req, res) => {
  // Agar category slug (jaise "business") aayi hai, usay pehle Category ID mein convert karo
  if (req.query.category) {
    const categoryDoc = await Category.findOne({ slug: req.query.category });
    if (!categoryDoc) {
      return res.status(200).json(
        new ApiResponse(200, { articles: [], total: 0, page: 1, limit: 10 }, "Articles fetched")
      );
    }
    req.query.category = categoryDoc._id.toString();
  }

  const features = new ApiFeatures(
    Article.find({ status: "published" }).populate("author", "name avatar").populate("category", "name slug"),
    req.query
  )
    .filter()
    .search(["title", "excerpt", "content"])
    .sort()
    .limitFields()
    .paginate();

  const articles = await features.query;
  const total = await Article.countDocuments({ status: "published" });

  res.status(200).json(
    new ApiResponse(
      200,
      { articles, total, page: features.pagination.page, limit: features.pagination.limit },
      "Articles fetched"
    )
  );
});

// @desc    Get single article by slug (Public)
// @route   GET /api/v1/articles/:slug
const getArticleBySlug = asyncHandler(async (req, res) => {
  const article = await Article.findOneAndUpdate(
    { slug: req.params.slug, status: "published" },
    { $inc: { views: 1 } },
    { new: true }
  )
    .populate("author", "name avatar bio")
    .populate("category", "name slug");

  if (!article) throw new ApiError(404, "Article not found");

  res.status(200).json(new ApiResponse(200, article, "Article fetched"));
});

// @desc    Get logged-in author's own articles
// @route   GET /api/v1/articles/my-articles
const getMyArticles = asyncHandler(async (req, res) => {
  const features = new ApiFeatures(
    Article.find({ author: req.user._id }).populate("category", "name slug"),
    req.query
  )
    .filter()
    .sort()
    .paginate();

  const articles = await features.query;
  const total = await Article.countDocuments({ author: req.user._id });

  res.status(200).json(new ApiResponse(200, { articles, total }, "Your articles fetched"));
});

// @desc    Get single article by id (Author/Admin - any status)
// @route   GET /api/v1/articles/id/:id
const getArticleById = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id)
    .populate("author", "name avatar")
    .populate("category", "name slug");

  if (!article) throw new ApiError(404, "Article not found");

  const isOwner = article.author._id.toString() === req.user._id.toString();
  const isPrivileged = ["admin"].includes(req.user.role);

  if (!isOwner && !isPrivileged) {
    throw new ApiError(403, "You do not have access to this article");
  }

  res.status(200).json(new ApiResponse(200, article, "Article fetched"));
});

// @desc    Edit own article (Author, only draft/rejected can be freely edited)
// @route   PATCH /api/v1/articles/:id
const updateArticle = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id);
  if (!article) throw new ApiError(404, "Article not found");

  const isOwner = article.author.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== "admin") {
    throw new ApiError(403, "You can only edit your own articles");
  }

  if (isOwner && req.user.role !== "admin" && article.status === "published") {
    throw new ApiError(400, "Published articles cannot be edited directly. Contact an admin.");
  }

  const allowedFields = ["title", "content", "excerpt", "category", "tags"];
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      article[field] = field === "tags" ? req.body[field].split(",").map((t) => t.trim()) : req.body[field];
    }
  });

  if (req.file) {
    article.featuredImage = `/uploads/${req.file.filename}`;
  }

  // Editing a rejected article resets it to draft
  if (article.status === "rejected") {
    article.status = "draft";
    article.rejectionReason = "";
  }

  await article.save();

  res.status(200).json(new ApiResponse(200, article, "Article updated"));
});

// @desc    Delete own draft article (Author) / any article (Admin)
// @route   DELETE /api/v1/articles/:id
const deleteArticle = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id);
  if (!article) throw new ApiError(404, "Article not found");

  const isOwner = article.author.toString() === req.user._id.toString();

  if (req.user.role === "admin") {
    await article.deleteOne();
    return res.status(200).json(new ApiResponse(200, null, "Article deleted"));
  }

  if (!isOwner) {
    throw new ApiError(403, "You can only delete your own articles");
  }

  if (article.status !== "draft") {
    throw new ApiError(400, "Only draft articles can be deleted by authors");
  }

  await article.deleteOne();
  res.status(200).json(new ApiResponse(200, null, "Draft deleted"));
});

// @desc    Submit article for approval (Author)
// @route   PATCH /api/v1/articles/:id/submit
const submitForApproval = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id);
  if (!article) throw new ApiError(404, "Article not found");

  const isOwner = article.author.toString() === req.user._id.toString();
  if (!isOwner) throw new ApiError(403, "You can only submit your own articles");

  if (!["draft", "rejected"].includes(article.status)) {
    throw new ApiError(400, "Only draft or rejected articles can be submitted");
  }

  article.status = "pending";
  article.rejectionReason = "";
  await article.save();

  // Notify all admins
  const admins = await User.find({ role: "admin" });
  await Notification.insertMany(
    admins.map((admin) => ({
      recipient: admin._id,
      type: "article_submitted",
      message: `"${article.title}" was submitted for approval`,
      relatedArticle: article._id,
    }))
  );

  res.status(200).json(new ApiResponse(200, article, "Article submitted for approval"));
});

// @desc    Approve & publish article (Admin)
// @route   PATCH /api/v1/articles/:id/approve
const approveArticle = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id);
  if (!article) throw new ApiError(404, "Article not found");

  if (article.status !== "pending") {
    throw new ApiError(400, "Only pending articles can be approved");
  }

  article.status = "published";
  article.publishedAt = new Date();
  await article.save();

  await Notification.create({
    recipient: article.author,
    type: "article_approved",
    message: `Your article "${article.title}" has been published`,
    relatedArticle: article._id,
  });

  res.status(200).json(new ApiResponse(200, article, "Article approved and published"));
});

// @desc    Reject article (Admin)
// @route   PATCH /api/v1/articles/:id/reject
const rejectArticle = asyncHandler(async (req, res) => {
  const { rejectionReason } = req.body;
  const article = await Article.findById(req.params.id);
  if (!article) throw new ApiError(404, "Article not found");

  if (article.status !== "pending") {
    throw new ApiError(400, "Only pending articles can be rejected");
  }

  article.status = "rejected";
  article.rejectionReason = rejectionReason;
  await article.save();

  await Notification.create({
    recipient: article.author,
    type: "article_rejected",
    message: `Your article "${article.title}" was rejected: ${rejectionReason}`,
    relatedArticle: article._id,
  });

  res.status(200).json(new ApiResponse(200, article, "Article rejected"));
});

// @desc    Get all articles regardless of status (Admin)
// @route   GET /api/v1/articles/admin/all
const getAllArticlesAdmin = asyncHandler(async (req, res) => {
  const features = new ApiFeatures(
    Article.find().populate("author", "name email").populate("category", "name slug"),
    req.query
  )
    .filter()
    .search(["title", "excerpt"])
    .sort()
    .paginate();

  const articles = await features.query;
  const total = await Article.countDocuments();

  res.status(200).json(new ApiResponse(200, { articles, total }, "All articles fetched"));
});

// @desc    Like / unlike an article (User)
// @route   PATCH /api/v1/articles/:id/like
const toggleLike = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id);
  if (!article) throw new ApiError(404, "Article not found");

  const alreadyLiked = article.likes.some((id) => id.toString() === req.user._id.toString());

  if (alreadyLiked) {
    article.likes = article.likes.filter((id) => id.toString() !== req.user._id.toString());
  } else {
    article.likes.push(req.user._id);
  }

  await article.save();

  res.status(200).json(
    new ApiResponse(200, { liked: !alreadyLiked, likesCount: article.likes.length }, "Like status updated")
  );
});

module.exports = {
  createArticle,
  getPublishedArticles,
  getArticleBySlug,
  getMyArticles,
  getArticleById,
  updateArticle,
  deleteArticle,
  submitForApproval,
  approveArticle,
  rejectArticle,
  getAllArticlesAdmin,
  toggleLike,
};
