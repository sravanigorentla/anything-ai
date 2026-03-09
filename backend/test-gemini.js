const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function list() {
    try {
        // There isn't a direct 'list' method easily available in the high-level SDK, 
        // but the error suggested calling ListModels.
        // Let's just try gemini-pro which is highly likely to work.
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent("Hello?");
        console.log("RESPONSE FLASH:", result.response.text());
    } catch (err) {
        console.error("FLASH ERROR:", err);
        try {
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
            const result = await model.generateContent("Hello?");
            console.log("RESPONSE PRO:", result.response.text());
        } catch (e) {
            console.error("PRO ERROR:", e);
        }
    }
}

list();
