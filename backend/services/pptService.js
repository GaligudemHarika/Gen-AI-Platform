const pptxgen = require("pptxgenjs");
const fs = require("fs");
const path = require("path");

async function createPPTReport(originalName, result) {
  const reportsDir = path.join(__dirname, "../reports");

  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }

  const ppt = new pptxgen();

  ppt.layout = "LAYOUT_WIDE";
  ppt.author = "ContentAI Platform";
  ppt.company = "SIH 2026";
  ppt.subject = originalName;
  ppt.title = "AI Content Transformation Report";
  ppt.lang = "en-US";

  // Theme colors
  const BLUE = "1E40AF";
  const DARK = "1F2937";
  const GRAY = "6B7280";
  const WHITE = "FFFFFF";

  // =====================================
  // Slide 1 - Cover
  // =====================================

  let slide = ppt.addSlide();
  slide.background = { color: WHITE };

  slide.addShape(ppt.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 13.33,
    h: 0.7,
    fill: { color: BLUE },
    line: { color: BLUE },
  });

  slide.addText("AI Content Transformation Report", {
    x: 0.6,
    y: 1,
    w: 11.5,
    h: 0.6,
    fontSize: 24,
    bold: true,
    color: BLUE,
  });

  slide.addText(`File: ${originalName}`, {
    x: 0.6,
    y: 1.8,
    fontSize: 16,
    color: DARK,
  });

  slide.addText(`Generated: ${new Date().toLocaleString()}`, {
    x: 0.6,
    y: 2.2,
    fontSize: 13,
    color: GRAY,
  });

  slide.addText(result.executiveSummary || "No summary available.", {
    x: 0.6,
    y: 3,
    w: 12,
    h: 2.8,
    fontSize: 18,
    color: DARK,
    valign: "top",
    breakLine: false,
  });

  // =====================================
  // Slide 2 - Key Points
  // =====================================

  slide = ppt.addSlide();
  slide.background = { color: WHITE };

  slide.addShape(ppt.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 13.33,
    h: 0.6,
    fill: { color: BLUE },
    line: { color: BLUE },
  });

  slide.addText("Key Points", {
    x: 0.6,
    y: 0.9,
    fontSize: 24,
    bold: true,
    color: BLUE,
  });

  const points =
    result.keyPoints && result.keyPoints.length
      ? result.keyPoints.map((p) => `• ${p}`).join("\n")
      : "No key points available.";

  slide.addText(points, {
    x: 0.8,
    y: 1.6,
    w: 11.5,
    h: 4.8,
    fontSize: 18,
    color: DARK,
    breakLine: false,
  });

  // =====================================
  // Slide 3 - Simplified Version
  // =====================================

  slide = ppt.addSlide();
  slide.background = { color: WHITE };

  slide.addShape(ppt.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 13.33,
    h: 0.6,
    fill: { color: BLUE },
    line: { color: BLUE },
  });

  slide.addText("Simplified Version", {
    x: 0.6,
    y: 0.9,
    fontSize: 24,
    bold: true,
    color: BLUE,
  });

  slide.addText(result.simplifiedVersion || "Not available.", {
    x: 0.6,
    y: 1.6,
    w: 12,
    h: 5,
    fontSize: 18,
    color: DARK,
    breakLine: false,
  });

  // =====================================
  // Slide 4 - Translations
  // =====================================

  slide = ppt.addSlide();
  slide.background = { color: WHITE };

  slide.addShape(ppt.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 13.33,
    h: 0.6,
    fill: { color: BLUE },
    line: { color: BLUE },
  });

  slide.addText("Translations", {
    x: 0.6,
    y: 0.9,
    fontSize: 24,
    bold: true,
    color: BLUE,
  });

  const translations = result.translations || {};

  const items = [
    ["English", translations.english],
    ["Hindi", translations.hindi],
    ["Telugu", translations.telugu],
    ["Tamil", translations.tamil],
    ["Kannada", translations.kannada],
  ];

  let y = 1.6;

  items.forEach(([lang, text]) => {
    slide.addText(`${lang}:`, {
      x: 0.7,
      y,
      fontSize: 16,
      bold: true,
      color: BLUE,
    });

    slide.addText(text || "Translation unavailable.", {
      x: 2.1,
      y,
      w: 10.5,
      h: 0.5,
      fontSize: 14,
      color: DARK,
      breakLine: false,
    });

    y += 0.7;
  });

  // =====================================
  // Footer (All Slides)
  // =====================================

  ppt._slides.forEach((s, index) => {
    s.addText(
      `ContentAI • Slide ${index + 1} • ${new Date().getFullYear()}`,
      {
        x: 0.4,
        y: 7,
        w: 12.5,
        h: 0.2,
        fontSize: 9,
        color: GRAY,
        align: "center",
      }
    );
  });

  const fileName = `report-${Date.now()}.pptx`;
  const filePath = path.join(reportsDir, fileName);

  await ppt.writeFile({ fileName: filePath });

  return `/reports/${fileName}`;
}

module.exports = { createPPTReport };