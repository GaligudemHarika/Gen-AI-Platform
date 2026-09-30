const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Tesseract = require("tesseract.js");
const { generateContent } = require("../services/aiService");

const router = express.Router();

// Upload configuration
const upload = multer({
  dest: path.join(__dirname, "../uploads"),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
  },
});

// POST /api/image
router.post("/", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload an image.",
      });
    }

    const type = req.body.type || "summary";
    const imagePath = req.file.path;

    console.time("OCR");

    // Extract text using Tesseract OCR
    const {
      data: { text },
    } = await Tesseract.recognize(imagePath, "eng");

    console.timeEnd("OCR");

    // Delete uploaded image
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }

    if (!text.trim()) {
      return res.status(400).json({
        success: false,
        message: "No text found in the image.",
      });
    }

    // Limit text for faster Ollama response
    const extractedText = text.slice(0, 3000);

    console.time("Ollama");

    const result = await generateContent(extractedText, type);

    console.timeEnd("Ollama");

    res.json({
      success: true,
      extractedText,
      type,
      result,
    });
  } catch (error) {
    console.error("Image Route Error:", error);

    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      success: false,
      message: "Failed to process image.",
    });
  }
});

module.exports = router;