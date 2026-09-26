const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const mammoth = require("mammoth");
const { PDFParse } = require("pdf-parse");
const Tesseract = require("tesseract.js");
const ffmpeg = require("fluent-ffmpeg");
const ffmpegPath = require("ffmpeg-static");

const router = express.Router();

ffmpeg.setFfmpegPath(ffmpegPath);

// ==========================
// MULTER STORAGE
// ==========================

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/");
    },

    filename: function (req, file, cb) {
        const uniqueName =
            Date.now() +
            "-" +
            Math.round(Math.random() * 1e9) +
            path.extname(file.originalname);

        cb(null, uniqueName);
    }
});

// ==========================
// FILE FILTER
// ==========================

const fileFilter = (req, file, cb) => {
    const extension = path
        .extname(file.originalname)
        .toLowerCase();

    const allowedExtensions = [
        ".txt",
        ".pdf",
        ".docx",
        ".jpg",
        ".jpeg",
        ".png",
        ".webp",
        ".mp4",
        ".mov",
        ".avi",
        ".mkv",
        ".webm"
    ];

    if (allowedExtensions.includes(extension)) {
        cb(null, true);
    } else {
        cb(
            new Error(
                "Only TXT, PDF, DOCX, JPG, JPEG, PNG, WEBP, MP4, MOV, AVI, MKV and WEBM files are allowed."
            ),
            false
        );
    }
};

// ==========================
// UPLOAD CONFIGURATION
// ==========================

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 50 * 1024 * 1024
    }
});

// ==========================
// OCR FUNCTION
// ==========================

async function extractImageText(filePath) {
    console.log("Starting OCR...");

    const result = await Tesseract.recognize(
        filePath,
        "eng",
        {
            logger: function (info) {
                if (info.status === "recognizing text") {
                    console.log(
                        `OCR progress: ${Math.round(
                            info.progress * 100
                        )}%`
                    );
                }
            }
        }
    );

    console.log("OCR completed.");

    return result.data.text;
}

// ==========================
// VIDEO AUDIO EXTRACTION
// ==========================

function extractAudioFromVideo(videoPath) {
    return new Promise((resolve, reject) => {
        const audioFileName =
            Date.now() +
            "-" +
            Math.round(Math.random() * 1e9) +
            ".wav";

        const audioPath = path.join(
            "uploads",
            audioFileName
        );

        console.log(
            "Extracting audio from video..."
        );

        ffmpeg(videoPath)
            .noVideo()
            .audioCodec("pcm_s16le")
            .audioChannels(1)
            .audioFrequency(16000)
            .format("wav")
            .on("start", () => {
                console.log(
                    "FFmpeg started..."
                );
            })
            .on("progress", (progress) => {
                if (progress.percent) {
                    console.log(
                        `Audio extraction: ${Math.round(
                            progress.percent
                        )}%`
                    );
                }
            })
            .on("end", () => {
                console.log(
                    "Audio extraction completed."
                );

                resolve(audioPath);
            })
            .on("error", (error) => {
                console.error(
                    "FFmpeg error:",
                    error.message
                );

                reject(error);
            })
            .save(audioPath);
    });
}

// ==========================
// TEXT EXTRACTION
// ==========================

async function extractText(file) {
    const filePath = file.path;

    const extension = path
        .extname(file.originalname)
        .toLowerCase();

    // TXT
    if (extension === ".txt") {
        return fs.readFileSync(
            filePath,
            "utf8"
        );
    }

    // PDF
    if (extension === ".pdf") {
        const dataBuffer =
            fs.readFileSync(filePath);

        const parser = new PDFParse({
            data: dataBuffer
        });

        const result =
            await parser.getText();

        await parser.destroy();

        return result.text;
    }

    // DOCX
    if (extension === ".docx") {
        const result =
            await mammoth.extractRawText({
                path: filePath
            });

        return result.value;
    }

    // IMAGE
    if (
        extension === ".jpg" ||
        extension === ".jpeg" ||
        extension === ".png" ||
        extension === ".webp"
    ) {
        return await extractImageText(
            filePath
        );
    }

    // VIDEO
    if (
        extension === ".mp4" ||
        extension === ".mov" ||
        extension === ".avi" ||
        extension === ".mkv" ||
        extension === ".webm"
    ) {
        const audioPath =
            await extractAudioFromVideo(
                filePath
            );

        return (
            "Audio extracted successfully.\n" +
            "Whisper transcription will be connected next.\n" +
            `Audio file: ${audioPath}`
        );
    }

    return "";
}

// ==========================
// UPLOAD API
// ==========================

router.post(
    "/",
    upload.single("file"),
    async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message:
                        "Please upload a file."
                });
            }

            console.log(
                "File received:",
                req.file.originalname
            );

            const extractedText =
                await extractText(
                    req.file
                );

            res.json({
                success: true,

                message:
                    "File uploaded and text extracted successfully.",

                file: {
                    originalName:
                        req.file.originalname,

                    filename:
                        req.file.filename,

                    mimetype:
                        req.file.mimetype,

                    size:
                        req.file.size,

                    path:
                        req.file.path
                },

                extractedText:
                    extractedText
            });

        } catch (error) {
            console.error(
                "File processing error:",
                error
            );

            res.status(500).json({
                success: false,

                message:
                    "File processing failed.",

                error:
                    error.message
            });
        }
    }
);

module.exports = router;