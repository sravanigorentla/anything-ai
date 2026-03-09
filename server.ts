import express from "express";
import { createServer as createViteServer } from "vite";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import authRoutes from "./server/routes/auth.js";
import chatRoutes from "./server/routes/chats.js";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "1mb" }));

  // CORS headers for cross-origin requests
  app.use((req, res, next) => {
    const allowedOrigin = process.env.APP_URL || "*";
    res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    if (req.method === "OPTIONS") {
      res.sendStatus(204);
      return;
    }
    next();
  });

  // Connect to MongoDB
  let mongoUri = process.env.MONGODB_URI;
  let connected = false;

  if (mongoUri && (mongoUri.startsWith("mongodb://") || mongoUri.startsWith("mongodb+srv://"))) {
    try {
      console.log("Attempting to connect to provided MONGODB_URI...");
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
      console.log("Connected to MongoDB successfully!");
      connected = true;
    } catch (err: any) {
      console.error("Failed to connect to provided MONGODB_URI:", err.message);
      if (err.message.includes("IP that isn't whitelisted")) {
        console.error("\n===========================================================");
        console.error("🚨 MONGODB ATLAS IP WHITELIST ERROR 🚨");
        console.error("This app is running on a cloud platform with dynamic IPs.");
        console.error("To fix this, go to your MongoDB Atlas dashboard:");
        console.error("1. Click 'Network Access' in the left sidebar");
        console.error("2. Click 'Add IP Address'");
        console.error("3. Click 'ALLOW ACCESS FROM ANYWHERE' (0.0.0.0/0)");
        console.error("4. Click 'Confirm'");
        console.error("===========================================================\n");
      }
      console.log("Falling back to in-memory MongoDB...");
    }
  }

  if (!connected) {
    try {
      console.log("Starting in-memory MongoDB...");
      const mongod = await MongoMemoryServer.create();
      mongoUri = mongod.getUri();
      await mongoose.connect(mongoUri);
      console.log("Connected to in-memory MongoDB");
    } catch (err: any) {
      console.error("Failed to start in-memory MongoDB:", err.message);
    }
  }

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ 
      status: "ok", 
      dbState: mongoose.connection.readyState,
      mongoUri: mongoUri ? "set" : "unset",
      apiKeyPrefix: process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.substring(0, 5) : "none"
    });
  });
  app.use("/api/auth", authRoutes);
  app.use("/api/chats", chatRoutes);

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
    app.get("*", (req, res) => {
      res.sendFile("index.html", { root: "dist" });
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
