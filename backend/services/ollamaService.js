const axios = require("axios");

const OLLAMA_URL =
  process.env.OLLAMA_URL || "http://127.0.0.1:11434";

const OLLAMA_MODEL =
  process.env.OLLAMA_MODEL || "llama3.2";

/* =========================================================
   CALL OLLAMA
========================================================= */

async function callOllama(prompt, options = {}) {
  console.log("======================================");
  console.log("Calling Ollama...");
  console.log("Model:", OLLAMA_MODEL);
  console.log("======================================");

  try {
    const response = await axios.post(
      `${OLLAMA_URL}/api/generate`,
      {
        model: OLLAMA_MODEL,
        prompt,
        stream: false,
        options: {
          temperature: options.temperature ?? 0.2,
          num_ctx: options.num_ctx || 4096,
          num_predict: options.num_predict || 700,
        },
      },
      {
        timeout: 300000,
      }
    );

    if (!response.data || !response.data.response) {
      throw new Error("Ollama returned an empty response.");
    }

    return response.data.response.trim();
  } catch (error) {
    console.error("Ollama Error:", error.message);

    if (error.response) {
      console.error("Ollama Response:", error.response.data);
    }

    throw error;
  }
}

/* =========================================================
   CLEAN JSON RESPONSE
========================================================= */

function cleanJsonResponse(text) {
  let cleaned = String(text || "").trim();

  cleaned = cleaned
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");

  if (start !== -1 && end !== -1 && end > start) {
    cleaned = cleaned.substring(start, end + 1);
  }

  return cleaned;
}

/* =========================================================
   NORMALIZE KEY POINTS
========================================================= */

function normalizeKeyPoints(keyPoints) {
  if (Array.isArray(keyPoints)) {
    return keyPoints
      .map((point) => String(point).trim())
      .filter((point) => point.length > 0);
  }

  if (typeof keyPoints === "string" && keyPoints.trim()) {
    return keyPoints
      .split(/\r?\n+/)
      .map((point) =>
        point
          .replace(/^[-•*]\s*/, "")
          .replace(/^\d+[\.\)]\s*/, "")
          .trim()
      )
      .filter((point) => point.length > 0);
  }

  return [];
}

/* =========================================================
   TRANSFORM ALL CONTENT
========================================================= */

async function transformAllContent(text) {
  if (!text || !text.trim()) {
    throw new Error("No content provided for transformation.");
  }

  // Prevent extremely large prompts
  const limitedText = text.trim().substring(0, 12000);

  const prompt = `
You are an AI content transformation assistant.

Analyze the following content and return ONLY valid JSON.

IMPORTANT:
- Do not use Markdown.
- Do not use code blocks.
- Do not add explanations outside the JSON.
- keyPoints MUST be a JSON ARRAY containing 5 to 8 important points.
- Each key point must be a complete sentence.
- Do not return keyPoints as one long string.
- simplifiedVersion must contain the complete simplified content.
- executiveSummary must be a useful summary.

Return exactly this structure:

{
  "executiveSummary": "A clear summary of the content.",
  "keyPoints": [
    "Important point 1.",
    "Important point 2.",
    "Important point 3.",
    "Important point 4.",
    "Important point 5."
  ],
  "simplifiedVersion": "The complete content rewritten in simple English."
}

CONTENT:
${limitedText}
`;

  const response = await callOllama(prompt, {
    temperature: 0.2,
    num_ctx: 4096,
    num_predict: 1200,
  });

  let result;

  try {
    result = JSON.parse(cleanJsonResponse(response));
  } catch (error) {
    console.error("JSON parsing failed.");
    console.error("Raw Ollama response:", response);

    result = {
      executiveSummary: response,
      keyPoints: [],
      simplifiedVersion: response,
    };
  }

  if (!result || typeof result !== "object") {
    result = {};
  }

  const keyPoints = normalizeKeyPoints(result.keyPoints);

  return {
    executiveSummary:
      typeof result.executiveSummary === "string"
        ? result.executiveSummary.trim()
        : "",

    keyPoints,

    simplifiedVersion:
      typeof result.simplifiedVersion === "string"
        ? result.simplifiedVersion.trim()
        : "",
  };
}

/* =========================================================
   TRANSLATE TEXT
========================================================= */

async function translateText(text, language = "Telugu") {
  if (!text || !text.trim()) {
    throw new Error("No content provided for translation.");
  }

  const limitedText = text.trim().substring(0, 7000);

  const prompt = `
Translate the following English content into ${language}.

Rules:
- Translate the complete content.
- Do not summarize.
- Do not remove important information.
- Do not add new information.
- Preserve the original meaning.
- Return ONLY the translation.
- Do not use Markdown.
- Do not use quotation marks around the answer.

English content:

${limitedText}
`;

  return await callOllama(prompt, {
    temperature: 0.2,
    num_ctx: 4096,
    num_predict: 1200,
  });
}

/* =========================================================
   GENERATE TRANSLATIONS
========================================================= */

async function generateTranslations(text) {
  const languages = [
    "English",
    "Hindi",
    "Telugu",
    "Tamil",
    "Kannada",
  ];

  const translations = {};

  for (const language of languages) {
    try {
      console.log(`Translating to ${language}...`);

      if (language === "English") {
        translations.english = text;
      } else {
        translations[language.toLowerCase()] =
          await translateText(text, language);
      }

      console.log(`${language} translation completed.`);
    } catch (error) {
      console.error(
        `${language} translation failed:`,
        error.message
      );

      translations[language.toLowerCase()] =
        "Translation unavailable.";
    }
  }

  return translations;
}

/* =========================================================
   BACKWARD COMPATIBILITY
========================================================= */

async function transformContent(text, format = "summary") {
  const result = await transformAllContent(text);

  return result.executiveSummary;
}

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  callOllama,
  transformContent,
  transformAllContent,
  translateText,
  generateTranslations,
};