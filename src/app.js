const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const path = require("path");
const routes = require("./routes");
const connectDB = require("./config/db");
const { notFound, errorHandler } = require("./middlewares/error.middleware");

const app = express();

// Security headers
app.use(helmet({ crossOriginResourcePolicy: false }));

// CORS - allow frontend to send cookies
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

// Body & cookie parsers
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Logger (only in development)
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// Ensure DB is connected before handling any request (needed for serverless)
let isConnected = false;
app.use(async (req, res, next) => {
  if (!isConnected) {
    try {
      await connectDB();
      isConnected = true;
    } catch (err) {
      return res.status(500).json({
        success: false,
        statusCode: 500,
        message: "Database connection failed",
      });
    }
  }
  next();
});

// Serve uploaded images statically
app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

// Health check
app.get("/api/v1/health", (req, res) => {
  res.status(200).json({ success: true, message: "Server is healthy" });
});

// Main API routes
app.use("/api/v1", routes);

// 404 + centralized error handler
app.use(notFound);
app.use(errorHandler);

module.exports = app;
