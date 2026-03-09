// const fetch = require('node-fetch'); // Use global fetch in Node 18+
require('dotenv').config();

async function testFetch() {
    const apiKey = process.env.GEMINI_API_KEY;
    const model = 'gemini-1.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const body = {
        contents: [{
            parts: [{ text: "Write a short poem about the moon." }]
        }]
    };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        const data = await response.json();
        console.log("FETCH STATUS:", response.status);
        console.log("FETCH DATA:", JSON.stringify(data, null, 2));
    } catch (err) {
        console.error("FETCH ERROR:", err);
    }
}

testFetch();
