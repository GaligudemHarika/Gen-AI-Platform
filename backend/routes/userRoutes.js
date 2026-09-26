const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/profile", authMiddleware, (req, res) => {
    res.json({
        message: "You are authorized to access this profile",
        userId: req.user.userId,
        email: req.user.email
    });
});

module.exports = router;