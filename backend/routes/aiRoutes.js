const express = require("express");
const { generateContent } = require("../services/aiService");

const router = express.Router();

// POST /api/ai
router.post("/", async (req, res) => {
  try {
    const { text, type } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Text is required.",
      });
    }

    const result = await generateContent(text, type || "summary");

    res.status(200).json({
      success: true,
      type: type || "summary",
      result,
    });
  } catch (error) {
    console.error("AI Route Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to generate content.",
    });
  }
});

module.exports = router;