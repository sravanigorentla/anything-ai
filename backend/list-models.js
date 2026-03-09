require('dotenv').config();

async function listModels() {
    const apiKey = process.env.GEMINI_API_KEY;
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        const generateContentModels = data.models?.filter(m => m.supportedGenerationMethods.includes('generateContent'));
        console.log("SUPPORTED MODELS:", generateContentModels.map(m => m.name));
    } catch (err) {
        console.error("LIST MODELS ERROR:", err);
    }
}

listModels();
