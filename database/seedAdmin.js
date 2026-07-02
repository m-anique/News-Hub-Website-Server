// Run this once to create your first admin account:
//   node database/seedAdmin.js
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../src/models/User");

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    const email = "admin@newsportal.com";
    const existing = await User.findOne({ email });

    if (existing) {
      console.log("Admin already exists:", email);
      process.exit(0);
    }

    const admin = await User.create({
      name: "Site Admin",
      email,
      password: "Admin@123", // change this after first login
      role: "admin",
    });

    console.log("Admin created successfully:");
    console.log(`  Email: ${admin.email}`);
    console.log(`  Password: Admin@123 (please change after first login)`);

    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exit(1);
  }
};

seedAdmin();
