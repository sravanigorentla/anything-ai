const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function testModels() {
    const models = [
        "gemini-1.5-flash",
        "gemini-2.0-flash",
        "gemini-pro-latest",
        "gemini-flash-latest"
    ];

    for (const modelName of models) {
        console.log(`TESTING MODEL: ${modelName}`);
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent("Hello?");
            console.log(`SUCCESS: ${modelName} -> ${result.response.text()}`);
            break; // Stop at first success
        } catch (err) {
            console.error(`FAILED: ${modelName} -> ${err.message}`);
        }
    }
}

testModels();
