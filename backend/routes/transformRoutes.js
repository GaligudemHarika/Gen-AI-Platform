const express = require("express");
const Transformation = require("../models/Transformation");
const authMiddleware = require("../middleware/authMiddleware");

const {
    transformContent
} = require("../services/aiService");

const router = express.Router();

// ==========================
// TRANSFORM CONTENT
// ==========================

router.post(
    "/",
    authMiddleware,
    async (req, res) => {
        try {
            const {
                content,
                type,
                language
            } = req.body;

            // ==========================
            // CHECK CONTENT
            // ==========================

            if (
                !content ||
                !content.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message:
                        "Content is required."
                });
            }

            // ==========================
            // CHECK TYPE
            // ==========================

            const allowedTypes = [
                "Summary",
                "Executive Summary",
                "Keywords",
                "Simplified Version",
                "Simple",
                "Rewrite",
                "Improve",
                "Formal",
                "Translation"
            ];

            const selectedType =
                type || "Improve";

            if (
                !allowedTypes.includes(
                    selectedType
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message:
                        "Invalid transformation type."
                });
            }

            console.log(
                "Transformation type:",
                selectedType
            );

            // ==========================
            // AI PROCESSING
            // ==========================

            const result =
                await transformContent(
                    content,
                    selectedType,
                    language
                );

            // ==========================
            // SAVE HISTORY
            // ==========================

            const transformation =
                new Transformation({
                    userId:
                        req.user.userId,

                    content:
                        content,

                    type:
                        selectedType,

                    result:
                        result
                });

            await transformation.save();

            // ==========================
            // RESPONSE
            // ==========================

            return res.json({
                success: true,

                message:
                    "Transformation completed successfully.",

                result:
                    result,

                transformationId:
                    transformation._id
            });

        } catch (error) {
            console.error(
                "Transformation error:",
                error
            );

            // ==========================
            // QUOTA ERROR
            // ==========================

            if (
                error.status === 429
            ) {
                return res.status(429).json({
                    success: false,
                    message:
                        "AI API quota has been exceeded. Please try again after the quota resets."
                });
            }

            // ==========================
            // AI BUSY
            // ==========================

            if (
                error.status === 503
            ) {
                return res.status(503).json({
                    success: false,
                    message:
                        "AI service is temporarily busy. Please try again later."
                });
            }

            // ==========================
            // OTHER ERROR
            // ==========================

            return res.status(500).json({
                success: false,

                message:
                    "AI transformation failed.",

                error:
                    error.message
            });
        }
    }
);

// ==========================
// TRANSFORMATION HISTORY
// ==========================

router.get(
    "/history",
    authMiddleware,
    async (req, res) => {
        try {
            const transformations =
                await Transformation
                    .find({
                        userId:
                            req.user.userId
                    })
                    .sort({
                        createdAt: -1
                    });

            return res.json({
                success: true,

                transformations:
                    transformations
            });

        } catch (error) {
            console.error(
                "History error:",
                error.message
            );

            return res.status(500).json({
                success: false,

                message:
                    "Failed to fetch transformation history."
            });
        }
    }
);

module.exports = router;