const express = require("express");
const router = express.Router();

const {
  getCommentsForArticle,
  createComment,
  deleteComment,
  getAllCommentsAdmin,
  moderateComment,
  getMyComments,
} = require("../controllers/comment.controller");

const { protect } = require("../middlewares/auth.middleware");
const { restrictTo } = require("../middlewares/role.middleware");
const validate = require("../middlewares/validate.middleware");
const { createCommentValidator } = require("../validators/comment.validator");

router.get("/article/:articleId", getCommentsForArticle);

router.use(protect);
router.get("/mine", getMyComments);
router.post("/", createCommentValidator, validate, createComment);
router.delete("/:id", deleteComment);

// Admin moderation
router.get("/admin/all", restrictTo("admin"), getAllCommentsAdmin);
router.patch("/:id/moderate", restrictTo("admin"), moderateComment);

module.exports = router;
