const express = require("express");
const router = express.Router();

router.use("/auth", require("./auth.routes"));
router.use("/users", require("./user.routes"));
router.use("/articles", require("./article.routes"));
router.use("/categories", require("./category.routes"));
router.use("/comments", require("./comment.routes"));
router.use("/bookmarks", require("./bookmark.routes"));
router.use("/notifications", require("./notification.routes"));
router.use("/settings", require("./settings.routes"));
router.use("/dashboard", require("./dashboard.routes"));
router.use("/analytics", require("./analytics.routes"));

module.exports = router;
