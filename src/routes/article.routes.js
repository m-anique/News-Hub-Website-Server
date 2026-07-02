const express = require("express");
const router = express.Router();

const {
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
} = require("../controllers/article.controller");

const { protect } = require("../middlewares/auth.middleware");
const { restrictTo } = require("../middlewares/role.middleware");
const upload = require("../middlewares/upload.middleware");
const validate = require("../middlewares/validate.middleware");
const {
  createArticleValidator,
  rejectArticleValidator,
} = require("../validators/article.validator");

// Public routes
router.get("/", getPublishedArticles);
router.get("/:slug", getArticleBySlug);

// Protected - specific/static routes MUST come before dynamic ones in real usage;
// here they use distinct prefixes so no clash occurs.
router.use(protect);

router.get("/id/:id", getArticleById);
router.get("/author/my-articles", restrictTo("author", "admin"), getMyArticles);

router.post(
  "/",
  restrictTo("author", "admin"),
  upload.single("featuredImage"),
  createArticleValidator,
  validate,
  createArticle
);

router.patch("/:id", restrictTo("author", "admin"), upload.single("featuredImage"), updateArticle);
router.delete("/:id", restrictTo("author", "admin"), deleteArticle);
router.patch("/:id/submit", restrictTo("author"), submitForApproval);
router.patch("/:id/like", toggleLike);

// Admin only
router.get("/admin/all", restrictTo("admin"), getAllArticlesAdmin);
router.patch("/:id/approve", restrictTo("admin"), approveArticle);
router.patch("/:id/reject", restrictTo("admin"), rejectArticleValidator, validate, rejectArticle);

module.exports = router;
