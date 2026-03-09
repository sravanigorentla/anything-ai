import express from "express";
import multer from "multer";
import { Chat } from "../models/Chat.js";
import { authMiddleware, AuthRequest } from "../middleware/auth.js";
import OpenAI from "openai";
import mammoth from "mammoth";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

let aiClient: OpenAI | null = null;

function getAiClient() {
  if (!aiClient) {
    const apiKey = process.env.GROK_API_KEY || process.env.GEMINI_API_KEY;
    console.log("API Key present:", !!apiKey, "Prefix:", apiKey ? apiKey.substring(0, 5) : "none");
    if (!apiKey) {
      throw new Error("GROK_API_KEY or GEMINI_API_KEY is not set");
    }
    aiClient = new OpenAI({
      apiKey: apiKey,
      baseURL: "https://api.x.ai/v1",
    });
  }
  return aiClient;
}

// Get all chats for user
router.get("/", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const chats = await Chat.find({ userId: req.userId }).sort({ updatedAt: -1 }).select("-messages");
    res.json(chats);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Create new chat
router.post("/", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const newChat = new Chat({
      userId: req.userId,
      title: "New Chat",
      messages: []
    });
    await newChat.save();
    res.json(newChat);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Get chat by ID
router.get("/:id", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const chat = await Chat.findOne({ _id: req.params.id, userId: req.userId });
    if (!chat) return res.status(404).json({ error: "Chat not found" });
    res.json(chat);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Delete chat
router.delete("/:id", authMiddleware, async (req: AuthRequest, res) => {
  try {
    await Chat.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Send message
router.post("/:id/messages", authMiddleware, upload.array("files"), async (req: AuthRequest, res) => {
  try {
    const chat = await Chat.findOne({ _id: req.params.id, userId: req.userId });
    if (!chat) return res.status(404).json({ error: "Chat not found" });

    const content: string = req.body.content || "";
    const files = req.files as Express.Multer.File[];
    
    let extractedText = "";
    const attachments = [];

    if (files && files.length > 0) {
      for (const file of files) {
        let text = "";
        if (file.mimetype === "application/pdf") {
          const data = await pdfParse(file.buffer);
          text = data.text;
        } else if (file.mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
          const result = await mammoth.extractRawText({ buffer: file.buffer });
          text = result.value;
        } else if (file.mimetype === "text/plain") {
          text = file.buffer.toString("utf-8");
        }
        
        if (text) {
          extractedText += `\n\n--- Content from ${file.originalname} ---\n${text}\n--- End of ${file.originalname} ---\n`;
          attachments.push({
            filename: file.originalname,
            mimeType: file.mimetype,
            data: "Extracted text included in prompt"
          });
        } else {
          attachments.push({
            filename: file.originalname,
            mimeType: file.mimetype,
            data: "Unsupported file format — text could not be extracted"
          });
        }
      }
    }

    const fullContent = content + (extractedText ? `\n\nAttached Documents Context:${extractedText}` : "");

    // Add user message to DB
    chat.messages.push({
      role: "user",
      content: content, // Store the original content visually
      attachments: attachments
    });

    // Update title if it's the first message
    if (chat.messages.length === 1 && chat.title === "New Chat" && content.trim()) {
      chat.title = content.substring(0, 30) + (content.length > 30 ? "..." : "");
    }

    // Format history for Grok
    const history: any[] = chat.messages.slice(0, -1).map(msg => ({
      role: msg.role === "user" ? "user" : "assistant",
      content: msg.content || "Attached files"
    }));

    // Add the new message with full context
    history.push({
      role: "user",
      content: fullContent
    });

    const ai = getAiClient();
    
    const response: any = await ai.chat.completions.create({
      model: "grok-2-latest",
      messages: history,
    });

    console.log("Grok API Response:", JSON.stringify(response, null, 2));

    if (response.error) {
      throw new Error(response.error.message || "Grok API returned an error");
    }

    const aiResponseText = response?.choices?.[0]?.message?.content || "I'm sorry, I couldn't generate a response.";

    // Add AI message to DB
    chat.messages.push({
      role: "model",
      content: aiResponseText
    });

    chat.updatedAt = new Date();
    await chat.save();

    res.json(chat);
  } catch (err: any) {
    console.error("Error generating response:", err);
    res.status(500).json({ error: err.message || "Server error" });
  }
});

export default router;
