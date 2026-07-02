const express = require("express");
const router = express.Router();

const {
  getPublicAuthors,
  getPublicAuthorProfile,
  updateProfile,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  makeAuthor,
} = require("../controllers/user.controller");

const { protect } = require("../middlewares/auth.middleware");
const { restrictTo } = require("../middlewares/role.middleware");
const upload = require("../middlewares/upload.middleware");

// Public routes (must stay above the protect middleware below)
router.get("/authors", getPublicAuthors);
router.get("/authors/:id", getPublicAuthorProfile);

router.use(protect);

// Any logged-in user
router.patch("/profile", upload.single("avatar"), updateProfile);

// Admin only
router.get("/", restrictTo("admin"), getAllUsers);
router.get("/:id", restrictTo("admin"), getUserById);
router.patch("/:id", restrictTo("admin"), updateUser);
router.delete("/:id", restrictTo("admin"), deleteUser);
router.patch("/:id/make-author", restrictTo("admin"), makeAuthor);

module.exports = router;
