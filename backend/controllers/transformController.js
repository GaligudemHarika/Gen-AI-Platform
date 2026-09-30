const Transformation = require("../models/Transformation");
const { transformContent } = require("../services/ollamaService");

// Create a new transformation
const createTransformation = async (req, res) => {
  try {
    const { text, type } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Text is required.",
      });
    }

    // Generate content using Ollama
    const result = await transformContent(text.slice(0, 3000), type || "summary");

    // Save to MongoDB
    const transformation = await Transformation.create({
      user: req.user?._id || null,
      input: text,
      output: result,
      type: type || "summary",
    });

    res.status(201).json({
      success: true,
      data: transformation,
    });
  } catch (error) {
    console.error("Create Transformation Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create transformation.",
    });
  }
};

// Get all transformations
const getTransformations = async (req, res) => {
  try {
    const transformations = await Transformation.find()
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: transformations,
    });
  } catch (error) {
    console.error("Get Transformations Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch transformations.",
    });
  }
};

// Get one transformation
const getTransformationById = async (req, res) => {
  try {
    const transformation = await Transformation.findById(req.params.id);

    if (!transformation) {
      return res.status(404).json({
        success: false,
        message: "Transformation not found.",
      });
    }

    res.json({
      success: true,
      data: transformation,
    });
  } catch (error) {
    console.error("Get Transformation Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch transformation.",
    });
  }
};

// Delete transformation
const deleteTransformation = async (req, res) => {
  try {
    const transformation = await Transformation.findById(req.params.id);

    if (!transformation) {
      return res.status(404).json({
        success: false,
        message: "Transformation not found.",
      });
    }

    await Transformation.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Transformation deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Transformation Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete transformation.",
    });
  }
};

module.exports = {
  createTransformation,
  getTransformations,
  getTransformationById,
  deleteTransformation,
};