const { body } = require("express-validator");

const createArticleValidator = [
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("content").trim().notEmpty().withMessage("Content is required"),
  body("category").notEmpty().withMessage("Category is required"),
  body("excerpt").optional().isLength({ max: 300 }).withMessage("Excerpt too long"),
];

const rejectArticleValidator = [
  body("rejectionReason").trim().notEmpty().withMessage("Rejection reason is required"),
];

module.exports = { createArticleValidator, rejectArticleValidator };
