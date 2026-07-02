const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: [
        "article_submitted",
        "article_approved",
        "article_rejected",
        "new_comment",
        "new_like",
        "general",
      ],
      default: "general",
    },
    message: {
      type: String,
      required: true,
    },
    relatedArticle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Article",
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notification", notificationSchema);
