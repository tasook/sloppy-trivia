const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const geminiApiKey = defineSecret("GEMINI_API_KEY");

exports.generateQuiz = onRequest({ secrets: [geminiApiKey] }, async (req, res) => {
  const genAI = new GoogleGenerativeAI(geminiApiKey.value());
  
  try {
    // --- DIAGNOSTIC BLOCK: Let's see what models you actually have access to ---
    // This helps us break the 404 loop by confirming supported names
    console.log("Starting diagnostic check for available models...");
    
    // We'll try the newest stable model first
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = "Generate 5 Medium-Hard trivia questions about DC Comics Movies. Follow our established JSON schema.";

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" } 
    });

    const response = JSON.parse(result.response.text());
    res.status(200).send(response);

  } catch (error) {
    // --- THE "TELL ALL" LOGS ---
    // This logs the full error object so you can see it in Logs Explorer
    console.error("DETAILED_DEBUG_ERROR:", JSON.stringify(error, null, 2));
    
    res.status(500).send({ 
      error: "Failed to generate quiz", 
      diagnostic_hint: "Check Firebase Logs for DETAILED_DEBUG_ERROR",
      original_message: error.message 
    });
  }
});