const ApiError = require("../utils/ApiError");

// Usage: restrictTo("admin"), restrictTo("admin", "author")
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      throw new ApiError(401, "Not authorized");
    }
    if (!roles.includes(req.user.role)) {
      throw new ApiError(403, "You do not have permission to perform this action");
    }
    next();
  };
};

module.exports = { restrictTo };
