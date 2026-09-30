const mongoose = require("mongoose");

const transformationSchema = new mongoose.Schema(
  {
    // User who uploaded the file
    userEmail: {
      type: String,
      required: [true, "User email is required."],
      trim: true,
      lowercase: true,
      index: true,
    },

    // Stored file name
    fileName: {
      type: String,
      required: [true, "File name is required."],
      trim: true,
    },

    // Original uploaded file name
    originalName: {
      type: String,
      required: [true, "Original file name is required."],
      trim: true,
    },

    // File type
    fileType: {
      type: String,
      required: true,
      enum: [
        "PDF",
        "DOC",
        "DOCX",
        "TXT",
        "TEXT",
        "IMAGE",
        "VIDEO",
        "WEBSITE",
        "MP4",
        "MOV",
        "AVI",
      ],
    },

    // AI Generated Result
    result: {
      executiveSummary: {
        type: String,
        default: "",
      },

      keyPoints: {
        type: [String],
        default: [],
      },

      simplifiedVersion: {
        type: String,
        default: "",
      },

      translations: {
        english: {
          type: String,
          default: "",
        },

        hindi: {
          type: String,
          default: "",
        },

        telugu: {
          type: String,
          default: "",
        },

        tamil: {
          type: String,
          default: "",
        },

        kannada: {
          type: String,
          default: "",
        },
      },
    },

    // Generated report paths
    pdf: {
      type: String,
      default: "",
    },

    ppt: {
      type: String,
      default: "",
    },

    // Processing status
    status: {
      type: String,
      enum: ["Pending", "Processing", "Completed", "Failed"],
      default: "Completed",
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for faster dashboard/history queries
transformationSchema.index({ createdAt: -1 });
transformationSchema.index({ userEmail: 1, createdAt: -1 });

module.exports = mongoose.model(
  "Transformation",
  transformationSchema
);