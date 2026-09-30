const express = require("express");
const multer = require("multer");
const path = require("path");
const { speechToText } = require("../services/speechService");

const router = express.Router();

// Storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

// Allow only audio files
const fileFilter = (req, file, cb) => {
  const allowed = /\.(mp3|wav|m4a|aac|ogg|flac)$/i;

  if (allowed.test(file.originalname)) {
    cb(null, true);
  } else {
    cb(new Error("Only audio files are allowed."), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
});

// POST /api/speech/speech
router.post("/speech", upload.single("audio"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Upload an audio file using field name 'audio'.",
      });
    }

    console.log("Audio Uploaded:", req.file.filename);

    const transcript = await speechToText(req.file.path);

    res.json({
      success: true,
      filename: req.file.filename,
      transcript,
    });

  } catch (error) {
    console.error("Speech Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;