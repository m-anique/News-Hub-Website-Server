const express = require("express");
const router = express.Router();

const { getMyBookmarks, addBookmark, removeBookmark } = require("../controllers/bookmark.controller");
const { protect } = require("../middlewares/auth.middleware");

router.use(protect);

router.get("/", getMyBookmarks);
router.post("/:articleId", addBookmark);
router.delete("/:articleId", removeBookmark);

module.exports = router;
