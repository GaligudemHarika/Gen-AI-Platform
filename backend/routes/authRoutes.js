const express = require("express");
const {
  registerUser,
  loginUser,
} = require("../controllers/authController");

const router = express.Router();

// ==============================
// Authentication Routes
// ==============================

// Register User
router.post("/register", registerUser);

// Login User
router.post("/login", loginUser);

// Test Route
router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Authentication API is working.",
  });
});

module.exports = router;