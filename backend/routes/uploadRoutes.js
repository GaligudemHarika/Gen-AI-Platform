const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const mammoth = require("mammoth");
const PDFDocument = require("pdfkit");
const PptxGenJS = require("pptxgenjs");
const pdfParse = require("pdf-parse");

const { transcribeMedia } = require("../services/whisperService");

const {
  transformAllContent,
  generateTranslations,
} = require("../services/ollamaService");

const router = express.Router();

/* =========================================================
   DIRECTORIES
========================================================= */

const uploadDirectory = path.join(__dirname, "../uploads");
const reportsDirectory = path.join(__dirname, "../reports");

if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, {
    recursive: true,
  });
}

if (!fs.existsSync(reportsDirectory)) {
  fs.mkdirSync(reportsDirectory, {
    recursive: true,
  });
}

/* =========================================================
   MULTER CONFIGURATION
========================================================= */

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDirectory);
  },

  filename: function (req, file, cb) {
    const extension = path.extname(file.originalname);

    const uniqueName =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1000000) +
      extension;

    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,

  limits: {
    fileSize: 500 * 1024 * 1024, // 500 MB
  },

  fileFilter: function (req, file, cb) {
    const allowedExtensions = [
      ".pdf",
      ".docx",
      ".txt",

      // Audio
      ".mp3",
      ".wav",
      ".m4a",
      ".aac",

      // Video
      ".mp4",
      ".mov",
      ".avi",
      ".mkv",
      ".webm",
    ];

    const extension = path
      .extname(file.originalname)
      .toLowerCase();

    if (allowedExtensions.includes(extension)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Unsupported file type. Supported files are PDF, DOCX, TXT, MP3, WAV, M4A, AAC, MP4, MOV, AVI, MKV and WEBM."
        )
      );
    }
  },
});

/* =========================================================
   HELPER FUNCTIONS
========================================================= */

function safeText(value) {
  if (value === null || value === undefined) {
    return "";
  }

  return String(value).trim();
}

function safeFileName(value) {
  return String(value || "AI_Report")
    .replace(/[^a-zA-Z0-9-_]/g, "_")
    .replace(/_+/g, "_")
    .substring(0, 100);
}

/* =========================================================
   PDF TEXT EXTRACTION
========================================================= */

async function extractPdfText(filePath) {
  console.log("Extracting PDF text...");
  console.log("Reading PDF...");

  const dataBuffer = fs.readFileSync(filePath);

  const data = await pdfParse(dataBuffer);

  console.log("PDF pages:", data.numpages);
  console.log(
    "Extracted PDF characters:",
    data.text.length
  );

  return safeText(data.text);
}

/* =========================================================
   DOCX TEXT EXTRACTION
========================================================= */

async function extractDocxText(filePath) {
  console.log("Extracting DOCX text...");

  const result = await mammoth.extractRawText({
    path: filePath,
  });

  const text = safeText(result.value);

  console.log(
    "Extracted DOCX characters:",
    text.length
  );

  return text;
}

/* =========================================================
   TXT TEXT EXTRACTION
========================================================= */

function extractTxtText(filePath) {
  console.log("Extracting TXT text...");

  const text = fs.readFileSync(
    filePath,
    "utf8"
  );

  console.log(
    "Extracted TXT characters:",
    text.length
  );

  return safeText(text);
}

/* =========================================================
   PDF REPORT
========================================================= */

function generatePdfReport({
  fileName,
  executiveSummary,
  keyPoints,
  simplifiedVersion,
  translations,
}) {
  return new Promise((resolve, reject) => {
    try {
      const baseName = safeFileName(
        path.parse(fileName).name
      );

      const outputFileName =
        `${baseName}_AI_Report_${Date.now()}.pdf`;

      const outputPath = path.join(
        reportsDirectory,
        outputFileName
      );

      const doc = new PDFDocument({
        size: "A4",
        margin: 50,
      });

      const stream = fs.createWriteStream(
        outputPath
      );

      stream.on("finish", () => {
        console.log(
          "PDF report created:",
          outputPath
        );

        resolve(
          `/reports/${encodeURIComponent(
            outputFileName
          )}`
        );
      });

      stream.on("error", reject);

      doc.pipe(stream);

      /* -----------------------------------------------------
         FONT
      ----------------------------------------------------- */

      const possibleFonts = [
        "C:\\Windows\\Fonts\\Nirmala.ttf",
        "C:\\Windows\\Fonts\\NirmalaUI.ttf",
      ];

      let fontPath = null;

      for (const font of possibleFonts) {
        if (fs.existsSync(font)) {
          fontPath = font;
          break;
        }
      }

      if (fontPath) {
        doc.font(fontPath);
      } else {
        doc.font("Helvetica");
      }

      /* -----------------------------------------------------
         TITLE
      ----------------------------------------------------- */

      doc
        .fontSize(22)
        .text(
          "AI Content Transformation Report",
          {
            align: "center",
          }
        );

      doc.moveDown();

      doc
        .fontSize(11)
        .text(
          `Original File: ${fileName}`,
          {
            align: "center",
          }
        );

      doc.moveDown(2);

      /* -----------------------------------------------------
         EXECUTIVE SUMMARY
      ----------------------------------------------------- */

      doc
        .fontSize(16)
        .text("Executive Summary");

      doc.moveDown(0.5);

      doc
        .fontSize(11)
        .text(
          safeText(executiveSummary) ||
            "No executive summary available.",
          {
            lineGap: 4,
          }
        );

      doc.moveDown(1.5);

      /* -----------------------------------------------------
         KEY POINTS
      ----------------------------------------------------- */

      doc
        .fontSize(16)
        .text("Key Points");

      doc.moveDown(0.5);

      if (
        Array.isArray(keyPoints) &&
        keyPoints.length > 0
      ) {
        keyPoints.forEach((point, index) => {
          doc
            .fontSize(11)
            .text(
              `${index + 1}. ${safeText(point)}`,
              {
                lineGap: 4,
              }
            );

          doc.moveDown(0.3);
        });
      } else {
        doc
          .fontSize(11)
          .text("No key points available.");
      }

      doc.moveDown(1.5);

      /* -----------------------------------------------------
         SIMPLIFIED VERSION
      ----------------------------------------------------- */

      doc
        .fontSize(16)
        .text("Simplified Version");

      doc.moveDown(0.5);

      doc
        .fontSize(11)
        .text(
          safeText(simplifiedVersion) ||
            "No simplified version available.",
          {
            lineGap: 4,
          }
        );

      doc.moveDown(1.5);

      /* -----------------------------------------------------
         TRANSLATIONS
      ----------------------------------------------------- */

      doc
        .fontSize(16)
        .text("Translations");

      doc.moveDown(0.7);

      const languageNames = {
        english: "English",
        hindi: "Hindi",
        telugu: "Telugu",
        tamil: "Tamil",
        kannada: "Kannada",
      };

      const languageKeys = [
        "english",
        "hindi",
        "telugu",
        "tamil",
        "kannada",
      ];

      languageKeys.forEach((language) => {
        const translatedText = safeText(
          translations?.[language]
        );

        doc
          .fontSize(13)
          .text(
            languageNames[language]
          );

        doc.moveDown(0.3);

        doc
          .fontSize(10)
          .text(
            translatedText ||
              "Translation unavailable.",
            {
              lineGap: 4,
            }
          );

        doc.moveDown(0.8);
      });

      /* -----------------------------------------------------
         FOOTER
      ----------------------------------------------------- */

      doc
        .fontSize(8)
        .text(
          "Generated by Gen AI Content Transformation Platform",
          50,
          780,
          {
            align: "center",
            width: 500,
          }
        );

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

/* =========================================================
   PPT REPORT
========================================================= */

async function generatePptReport({
  fileName,
  executiveSummary,
  keyPoints,
  simplifiedVersion,
  translations,
}) {
  const pptx = new PptxGenJS();

  pptx.layout = "LAYOUT_WIDE";

  pptx.author =
    "Gen AI Content Transformation Platform";

  pptx.subject =
    "AI Content Transformation Report";

  pptx.title =
    "AI Content Transformation Report";

  pptx.company =
    "Gen AI Content Transformation Platform";

  /* -------------------------------------------------------
     TITLE SLIDE
  ------------------------------------------------------- */

  let slide = pptx.addSlide();

  slide.addText(
    "AI Content Transformation",
    {
      x: 0.7,
      y: 1.4,
      w: 12,
      h: 0.8,
      fontSize: 28,
      bold: true,
      align: "center",
    }
  );

  slide.addText(
    "Generated AI Report",
    {
      x: 0.7,
      y: 2.4,
      w: 12,
      h: 0.5,
      fontSize: 20,
      align: "center",
    }
  );

  slide.addText(
    `Source: ${fileName}`,
    {
      x: 1,
      y: 4.5,
      w: 11,
      h: 0.5,
      fontSize: 14,
      align: "center",
    }
  );

  /* -------------------------------------------------------
     EXECUTIVE SUMMARY
  ------------------------------------------------------- */

  slide = pptx.addSlide();

  slide.addText(
    "Executive Summary",
    {
      x: 0.6,
      y: 0.4,
      w: 12,
      h: 0.6,
      fontSize: 24,
      bold: true,
    }
  );

  slide.addText(
    safeText(executiveSummary) ||
      "No executive summary available.",
    {
      x: 0.8,
      y: 1.4,
      w: 11.5,
      h: 4.8,
      fontSize: 18,
      breakLine: false,
      valign: "top",
      margin: 0.1,
    }
  );

  /* -------------------------------------------------------
     KEY POINTS
  ------------------------------------------------------- */

  slide = pptx.addSlide();

  slide.addText(
    "Key Points",
    {
      x: 0.6,
      y: 0.4,
      w: 12,
      h: 0.6,
      fontSize: 24,
      bold: true,
    }
  );

  const points =
    Array.isArray(keyPoints)
      ? keyPoints
      : [];

  if (points.length > 0) {
    const bulletText = points
      .map((point) => ({
        text: safeText(point),
        options: {
          bullet: {
            indent: 18,
          },
          hanging: 3,
        },
      }));

    slide.addText(
      bulletText,
      {
        x: 0.9,
        y: 1.3,
        w: 11.2,
        h: 5,
        fontSize: 17,
        breakLine: true,
        valign: "top",
      }
    );
  } else {
    slide.addText(
      "No key points available.",
      {
        x: 0.9,
        y: 1.5,
        w: 11,
        h: 2,
        fontSize: 17,
      }
    );
  }

  /* -------------------------------------------------------
     SIMPLIFIED VERSION
  ------------------------------------------------------- */

  slide = pptx.addSlide();

  slide.addText(
    "Simplified Version",
    {
      x: 0.6,
      y: 0.4,
      w: 12,
      h: 0.6,
      fontSize: 24,
      bold: true,
    }
  );

  slide.addText(
    safeText(simplifiedVersion) ||
      "No simplified version available.",
    {
      x: 0.8,
      y: 1.3,
      w: 11.4,
      h: 5,
      fontSize: 17,
      valign: "top",
      margin: 0.1,
    }
  );

  /* -------------------------------------------------------
     TRANSLATION SLIDES
  ------------------------------------------------------- */

  const languageNames = {
    english: "English",
    hindi: "Hindi",
    telugu: "Telugu",
    tamil: "Tamil",
    kannada: "Kannada",
  };

  const languages = [
    "english",
    "hindi",
    "telugu",
    "tamil",
    "kannada",
  ];

  languages.forEach((language) => {
    slide = pptx.addSlide();

    slide.addText(
      `${languageNames[language]} Translation`,
      {
        x: 0.6,
        y: 0.4,
        w: 12,
        h: 0.6,
        fontSize: 24,
        bold: true,
      }
    );

    slide.addText(
      safeText(
        translations?.[language]
      ) ||
        "Translation unavailable.",
      {
        x: 0.8,
        y: 1.3,
        w: 11.4,
        h: 5,
        fontSize: 17,
        valign: "top",
        margin: 0.1,
      }
    );
  });

  /* -------------------------------------------------------
     SAVE PPT
  ------------------------------------------------------- */

  const baseName = safeFileName(
    path.parse(fileName).name
  );

  const outputFileName =
    `${baseName}_AI_Report_${Date.now()}.pptx`;

  const outputPath = path.join(
    reportsDirectory,
    outputFileName
  );

  await pptx.writeFile({
    fileName: outputPath,
  });

  console.log(
    "PPT report created:",
    outputPath
  );

  return `/reports/${encodeURIComponent(
    outputFileName
  )}`;
}

/* =========================================================
   TEST ROUTE
========================================================= */

router.get("/", (req, res) => {
  res.json({
    success: true,
    message:
      "Upload API is working.",
  });
});

/* =========================================================
   MAIN UPLOAD ROUTE
   SUPPORTS:
   FILE + DIRECT TEXT
========================================================= */

router.post(
  "/",
  upload.single("file"),
  async (req, res) => {
    let uploadedFilePath = null;

    try {
      console.log("\n=================================");
      console.log("FILE / TEXT UPLOAD");
      console.log("=================================");

      console.log(
        "File:",
        req.file
          ? req.file.originalname
          : "No file"
      );

      console.log(
        "Direct text:",
        req.body?.text
          ? "Yes"
          : "No"
      );

      /* =====================================================
         CHECK FILE OR TEXT
      ===================================================== */

      if (
        !req.file &&
        !safeText(req.body?.text)
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Please upload a file or enter some text.",
        });
      }

      /* =====================================================
         VARIABLES
      ===================================================== */

      let originalText = "";
      let originalFileName =
        "Direct Text Input";

      /* =====================================================
         DIRECT TEXT INPUT
      ===================================================== */

      if (
        !req.file &&
        safeText(req.body?.text)
      ) {
        console.log(
          "Using direct text input..."
        );

        originalText =
          safeText(req.body.text);

        originalFileName =
          "Direct Text Input";

        console.log(
          "Direct text characters:",
          originalText.length
        );
      }

      /* =====================================================
         FILE INPUT
      ===================================================== */

      if (req.file) {
        uploadedFilePath =
          req.file.path;

        originalFileName =
          req.file.originalname;

        const extension =
          path.extname(
            req.file.originalname
          ).toLowerCase();

        console.log(
          "File path:",
          uploadedFilePath
        );

        console.log(
          "File extension:",
          extension
        );

        console.log(
          "File size:",
          req.file.size
        );

        /* =================================================
           PDF
        ================================================= */

        if (extension === ".pdf") {
          console.log(
            "Extracting PDF..."
          );

          originalText =
            await extractPdfText(
              uploadedFilePath
            );
        }

        /* =================================================
           DOCX
        ================================================= */

        else if (
          extension === ".docx"
        ) {
          console.log(
            "Extracting DOCX..."
          );

          originalText =
            await extractDocxText(
              uploadedFilePath
            );
        }

        /* =================================================
           TXT
        ================================================= */

        else if (
          extension === ".txt"
        ) {
          console.log(
            "Extracting TXT..."
          );

          originalText =
            extractTxtText(
              uploadedFilePath
            );
        }

        /* =================================================
           AUDIO / VIDEO
        ================================================= */

        else if (
          [
            ".mp3",
            ".wav",
            ".m4a",
            ".aac",
            ".mp4",
            ".mov",
            ".avi",
            ".mkv",
            ".webm",
          ].includes(extension)
        ) {
          console.log(
            "Audio/video detected."
          );

          console.log(
            "Starting Whisper transcription..."
          );

          originalText =
            await transcribeMedia(
              uploadedFilePath
            );

          console.log(
            "Whisper transcription completed."
          );

          console.log(
            "Transcribed characters:",
            safeText(originalText).length
          );
        }

        /* =================================================
           UNSUPPORTED
        ================================================= */

        else {
          return res.status(400).json({
            success: false,
            message:
              "Unsupported file type.",
          });
        }
      }

      /* =====================================================
         VALIDATE EXTRACTED TEXT
      ===================================================== */

      originalText =
        safeText(originalText);

      if (!originalText) {
        return res.status(400).json({
          success: false,
          message:
            "No readable text was found in the uploaded content.",
        });
      }

      console.log(
        "Content extracted successfully."
      );

      console.log(
        "Extracted characters:",
        originalText.length
      );

      console.log(
        "Preview:",
        originalText.substring(0, 500)
      );

      /* =====================================================
         LIMIT TEXT FOR AI
      ===================================================== */

      const aiInput =
        originalText.substring(
          0,
          12000
        );

      /* =====================================================
         OLLAMA AI TRANSFORMATION
      ===================================================== */

      console.log("\n=================================");
      console.log(
        "AI CONTENT TRANSFORMATION"
      );
      console.log("=================================");

      let aiResult;

      try {
        aiResult =
          await transformAllContent(
            aiInput
          );

        console.log(
          "AI transformation completed."
        );
      } catch (error) {
        console.error(
          "AI transformation error:",
          error.message
        );

        return res.status(500).json({
          success: false,
          message:
            "AI content transformation failed.",
          error: error.message,
        });
      }

      /* =====================================================
         NORMALIZE AI RESULT
      ===================================================== */

      const executiveSummary =
        safeText(
          aiResult?.executiveSummary
        );

      let keyPoints = [];

      if (
        Array.isArray(
          aiResult?.keyPoints
        )
      ) {
        keyPoints =
          aiResult.keyPoints
            .map((item) =>
              safeText(item)
            )
            .filter(Boolean);
      } else if (
        typeof aiResult?.keyPoints ===
        "string"
      ) {
        keyPoints =
          aiResult.keyPoints
            .split("\n")
            .map((item) =>
              item
                .replace(
                  /^\s*[-*•\d.)]+\s*/,
                  ""
                )
                .trim()
            )
            .filter(Boolean);
      }

      const simplifiedVersion =
        safeText(
          aiResult?.simplifiedVersion
        );

      console.log(
        "Executive Summary:",
        executiveSummary
      );

      console.log(
        "Key Points:",
        keyPoints
      );

      console.log(
        "Simplified Version generated."
      );

      /* =====================================================
         TRANSLATIONS
      ===================================================== */

      console.log("\n=================================");
      console.log(
        "MULTI-LANGUAGE TRANSLATION"
      );
      console.log("=================================");

      const textForTranslation =
        simplifiedVersion ||
        executiveSummary ||
        originalText;

      let translations;

      try {
        translations =
          await generateTranslations(
            textForTranslation
          );

        console.log(
          "Translations completed."
        );
      } catch (error) {
        console.error(
          "Translation error:",
          error.message
        );

        translations = {
          english:
            textForTranslation,

          hindi:
            "Translation unavailable.",

          telugu:
            "Translation unavailable.",

          tamil:
            "Translation unavailable.",

          kannada:
            "Translation unavailable.",
        };
      }

      /* =====================================================
         NORMALIZE TRANSLATIONS
      ===================================================== */

      translations = {
        english:
          safeText(
            translations?.english
          ) ||
          textForTranslation,

        hindi:
          safeText(
            translations?.hindi
          ) ||
          "Translation unavailable.",

        telugu:
          safeText(
            translations?.telugu
          ) ||
          "Translation unavailable.",

        tamil:
          safeText(
            translations?.tamil
          ) ||
          "Translation unavailable.",

        kannada:
          safeText(
            translations?.kannada
          ) ||
          "Translation unavailable.",
      };

      console.log(
        "English translation:",
        translations.english.length
      );

      console.log(
        "Hindi translation:",
        translations.hindi.length
      );

      console.log(
        "Telugu translation:",
        translations.telugu.length
      );

      console.log(
        "Tamil translation:",
        translations.tamil.length
      );

      console.log(
        "Kannada translation:",
        translations.kannada.length
      );

      /* =====================================================
         GENERATE PDF
      ===================================================== */

      console.log("\n=================================");
      console.log(
        "GENERATING PDF REPORT"
      );
      console.log("=================================");

      let pdfUrl = null;

      try {
        pdfUrl =
          await generatePdfReport({
            fileName:
              originalFileName,

            executiveSummary,

            keyPoints,

            simplifiedVersion,

            translations,
          });

        console.log(
          "PDF generated successfully."
        );
      } catch (error) {
        console.error(
          "PDF generation error:",
          error.message
        );

        pdfUrl = null;
      }

      /* =====================================================
         GENERATE PPT
      ===================================================== */

      console.log("\n=================================");
      console.log(
        "GENERATING PPT REPORT"
      );
      console.log("=================================");

      let pptUrl = null;

      try {
        pptUrl =
          await generatePptReport({
            fileName:
              originalFileName,

            executiveSummary,

            keyPoints,

            simplifiedVersion,

            translations,
          });

        console.log(
          "PPT generated successfully."
        );
      } catch (error) {
        console.error(
          "PPT generation error:",
          error.message
        );

        pptUrl = null;
      }

      /* =====================================================
         DELETE TEMPORARY UPLOAD
      ===================================================== */

      if (
        uploadedFilePath &&
        fs.existsSync(uploadedFilePath)
      ) {
        try {
          fs.unlinkSync(
            uploadedFilePath
          );

          console.log(
            "Temporary uploaded file deleted."
          );
        } catch (deleteError) {
          console.error(
            "Could not delete temporary file:",
            deleteError.message
          );
        }
      }

      /* =====================================================
         FINAL RESPONSE
      ===================================================== */

      console.log("\n=================================");
      console.log(
        "PROCESSING COMPLETED"
      );
      console.log("=================================");

      return res.json({
        success: true,

        fileName:
          originalFileName,

        originalText:

          originalText,

        executiveSummary:

          executiveSummary,

        keyPoints:

          keyPoints,

        simplifiedVersion:

          simplifiedVersion,

        translations:

          translations,

        pdf:

          pdfUrl,

        ppt:

          pptUrl,
      });
    } catch (error) {
      console.error("\n=================================");
      console.error(
        "UPLOAD PROCESS ERROR"
      );
      console.error("=================================");

      console.error(
        error
      );

      /* =====================================================
         CLEANUP AFTER ERROR
      ===================================================== */

      if (
        uploadedFilePath &&
        fs.existsSync(uploadedFilePath)
      ) {
        try {
          fs.unlinkSync(
            uploadedFilePath
          );

          console.log(
            "Temporary file deleted after error."
          );
        } catch (deleteError) {
          console.error(
            "Cleanup error:",
            deleteError.message
          );
        }
      }

      return res.status(500).json({
        success: false,

        message:
          "Content processing failed.",

        error:
          error.message,
      });
    }
  }
);

/* =========================================================
   MULTER ERROR HANDLER
========================================================= */

router.use(
  (error, req, res, next) => {
    if (
      error instanceof
      multer.MulterError
    ) {
      console.error(
        "Multer error:",
        error
      );

      if (
        error.code ===
        "LIMIT_FILE_SIZE"
      ) {
        return res.status(400).json({
          success: false,
          message:
            "File is too large. Maximum allowed size is 500 MB.",
        });
      }

      return res.status(400).json({
        success: false,
        message:
          error.message ||
          "File upload error.",
      });
    }

    if (error) {
      console.error(
        "Upload middleware error:",
        error
      );

      return res.status(400).json({
        success: false,
        message:
          error.message ||
          "File upload failed.",
      });
    }

    next();
  }
);

/* =========================================================
   EXPORT
========================================================= */

module.exports = router;