const { GoogleGenAI } = require("@google/genai");

// ==========================
// GEMINI AI CONFIGURATION
// ==========================

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

// ==========================
// GENERATE AI RESPONSE
// ==========================

async function generateAI(prompt) {
    try {
        console.log("Sending request to Gemini...");

        const response = await ai.models.generateContent({
            model: "gemini-3.6-flash",
            contents: prompt
        });

        console.log("Gemini response received successfully.");

        return response.text;

    } catch (error) {
        console.error(
            "AI Service Error:",
            error.message
        );

        if (error.status === 429) {
            const quotaError = new Error(
                "AI API quota has been exceeded. Please try again after the quota resets."
            );

            quotaError.status = 429;

            throw quotaError;
        }

        if (error.status === 503) {
            const busyError = new Error(
                "AI service is temporarily busy. Please try again later."
            );

            busyError.status = 503;

            throw busyError;
        }

        throw error;
    }
}

// ==========================
// EXECUTIVE SUMMARY
// ==========================

async function generateSummary(content) {
    const prompt = `
You are an AI content transformation assistant.

Create a clear executive summary of the following content.

Requirements:
- Include the main ideas.
- Keep important facts.
- Remove unnecessary repetition.
- Use simple and clear language.
- Do not add information that is not present.

Content:
${content}

Return only the executive summary.
`;

    return await generateAI(prompt);
}

// ==========================
// KEYWORDS
// ==========================

async function generateKeywords(content) {
    const prompt = `
You are an AI content analysis assistant.

Extract the most important keywords from the following content.

Requirements:
- Identify the main topics and concepts.
- Return 5 to 15 important keywords.
- Do not write explanations.
- Return the keywords as a simple list.

Content:
${content}
`;

    return await generateAI(prompt);
}

// ==========================
// SIMPLIFIED VERSION
// ==========================

async function generateSimplified(content) {
    const prompt = `
You are an AI writing assistant.

Rewrite the following content in simple and easy-to-understand language.

Requirements:
- Keep the original meaning.
- Use short and clear sentences.
- Avoid unnecessary difficult words.
- Do not add new information.

Content:
${content}

Return only the simplified version.
`;

    return await generateAI(prompt);
}

// ==========================
// TRANSLATION
// ==========================

async function generateTranslation(
    content,
    language = "Telugu"
) {
    const prompt = `
You are an AI translation assistant.

Translate the following content into ${language}.

Requirements:
- Preserve the original meaning.
- Use natural language.
- Do not add extra information.
- Return only the translation.

Content:
${content}
`;

    return await generateAI(prompt);
}

// ==========================
// GENERAL TRANSFORMATION
// ==========================

async function transformContent(
    content,
    type,
    language
) {
    switch (type) {
        case "Summary":
        case "Executive Summary":
            return await generateSummary(content);

        case "Keywords":
            return await generateKeywords(content);

        case "Simplified Version":
        case "Simple":
            return await generateSimplified(content);

        case "Translation":
            return await generateTranslation(
                content,
                language || "Telugu"
            );

        default:
            const prompt = `
You are an AI content transformation assistant.

Task:
${type || "Improve the content"}

Keep the original meaning and return only the transformed content.

Content:
${content}
`;

            return await generateAI(prompt);
    }
}

// ==========================
// EXPORT
// ==========================

module.exports = {
    generateAI,
    generateSummary,
    generateKeywords,
    generateSimplified,
    generateTranslation,
    transformContent
};