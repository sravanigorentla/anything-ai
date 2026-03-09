import OpenAI from "openai";
import dotenv from "dotenv";
dotenv.config();

const apiKey = process.env.GROK_API_KEY || process.env.GEMINI_API_KEY;
console.log("Key:", apiKey?.substring(0, 5));

const ai = new OpenAI({
  apiKey: apiKey,
  baseURL: "https://api.xai.com/v1",
});

async function run() {
  try {
    const response = await ai.chat.completions.create({
      model: "grok-2-latest",
      messages: [{ role: "user", content: "Hello" }],
    });
    console.log(JSON.stringify(response, null, 2));
  } catch (err) {
    console.error("Error:", err);
  }
}
run();
