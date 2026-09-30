const express = require("express");
const fs = require("fs");
const path = require("path");
const Transformation = require("../models/Transformation");

const router = express.Router();

// ======================================
// Get All Transformations (History)
// ======================================
router.get("/", async (req, res) => {
  try {
    const transformations = await Transformation.find()
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      totalFiles: transformations.length,
      transformations,
    });

  } catch (error) {
    console.error("Get Transformations Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch history.",
    });
  }
});

// ======================================
// Dashboard Statistics
// ======================================
router.get("/stats", async (req, res) => {
  try {
    const [
      totalFiles,
      pdfCount,
      docCount,
      txtCount,
      videoCount,
      completed,
      processing,
      failed,
    ] = await Promise.all([
      Transformation.countDocuments(),
      Transformation.countDocuments({ fileType: "PDF" }),
      Transformation.countDocuments({
        fileType: { $in: ["DOC", "DOCX"] },
      }),
      Transformation.countDocuments({
        fileType: { $in: ["TXT", "TEXT"] },
      }),
      Transformation.countDocuments({
        fileType: { $in: ["VIDEO", "MP4", "MOV", "AVI"] },
      }),
      Transformation.countDocuments({ status: "Completed" }),
      Transformation.countDocuments({ status: "Processing" }),
      Transformation.countDocuments({ status: "Failed" }),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalFiles,
        pdfCount,
        docCount,
        txtCount,
        videoCount,
        completed,
        processing,
        failed,
      },
    });

  } catch (error) {
    console.error("Stats Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics.",
    });
  }
});

// ======================================
// Get Single Transformation
// ======================================
router.get("/:id", async (req, res) => {
  try {
    const transformation = await Transformation.findById(req.params.id);

    if (!transformation) {
      return res.status(404).json({
        success: false,
        message: "Transformation not found.",
      });
    }

    res.status(200).json({
      success: true,
      transformation,
    });

  } catch (error) {
    console.error("Get Single Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch transformation.",
    });
  }
});

// ======================================
// Delete Transformation
// ======================================
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Transformation.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Transformation not found.",
      });
    }

    // Delete generated PDF
    if (deleted.pdf) {
      const pdfPath = path.join(__dirname, "..", deleted.pdf.replace(/^\/+/, ""));

      if (fs.existsSync(pdfPath)) {
        fs.unlinkSync(pdfPath);
      }
    }

    // Delete generated PPT
    if (deleted.ppt) {
      const pptPath = path.join(__dirname, "..", deleted.ppt.replace(/^\/+/, ""));

      if (fs.existsSync(pptPath)) {
        fs.unlinkSync(pptPath);
      }
    }

    res.status(200).json({
      success: true,
      message: "Transformation deleted successfully.",
    });

  } catch (error) {
    console.error("Delete Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to delete transformation.",
    });
  }
});

module.exports = router;