const { body } = require("express-validator");

const createCommentValidator = [
  body("content").trim().notEmpty().withMessage("Comment content is required"),
  body("article").notEmpty().withMessage("Article id is required"),
];

module.exports = { createCommentValidator };
