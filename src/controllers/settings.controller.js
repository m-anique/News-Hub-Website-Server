const Settings = require("../models/Settings");
const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/ApiResponse");

// Ensures a single settings document exists and returns it
const getOrCreateSettings = async () => {
  let settings = await Settings.findOne();
  if (!settings) {
    settings = await Settings.create({});
  }
  return settings;
};

// @desc    Get site settings (Public)
// @route   GET /api/v1/settings
const getSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();
  res.status(200).json(new ApiResponse(200, settings, "Settings fetched"));
});

// @desc    Update site settings (Admin)
// @route   PATCH /api/v1/settings
const updateSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();

  const allowedFields = [
    "siteName",
    "siteDescription",
    "logo",
    "contactEmail",
    "socialLinks",
    "allowRegistration",
    "allowComments",
  ];

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) settings[field] = req.body[field];
  });

  await settings.save();

  res.status(200).json(new ApiResponse(200, settings, "Settings updated"));
});

module.exports = { getSettings, updateSettings };
