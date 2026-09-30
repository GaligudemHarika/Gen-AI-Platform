const { transformContent } = require("./ollamaService");

// Generate content using Ollama
async function generateContent(text, type = "summary") {
  try {
    if (!text || !text.trim()) {
      throw new Error("Text is required.");
    }

    // Limit long text for faster processing
    const inputText = text.slice(0, 3000);

    const result = await transformContent(inputText, type);

    return result;
  } catch (error) {
    console.error("AI Service Error:", error.message);
    throw new Error("Failed to generate content.");
  }
}

module.exports = {
  generateContent,
};