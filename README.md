# AnythingAI

A professional, modern AI chatbot web application with authentication, chat history, and document upload capabilities.

## Features

- **Modern UI**: Clean, responsive, dark-mode default interface similar to ChatGPT.
- **Authentication**: Secure JWT-based user registration and login.
- **Chat History**: Conversations are saved to a MongoDB database and can be resumed or deleted.
- **Document Analysis**: Upload PDF, DOCX, or TXT files and ask the AI questions about their content.
- **Voice Input**: Use your microphone to dictate messages using the Web Speech API.
- **Google Gemini AI**: Powered by the advanced Google Gemini API.

## Tech Stack

- **Frontend**: React, Tailwind CSS, React Router, Lucide Icons, React Markdown.
- **Backend**: Node.js, Express, Mongoose (MongoDB).
- **AI Integration**: `@google/genai` SDK.

## Local Development Setup

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (optional, the app will use an in-memory MongoDB instance if no URI is provided)
- A Google Gemini API Key

### 1. Clone the repository and install dependencies

```bash
npm install
```

### 2. Environment Variables

Copy the `.env.example` file to `.env` and fill in your details:

```bash
cp .env.example .env
```

Edit `.env` and add your Gemini API Key:

```env
GEMINI_API_KEY="your_gemini_api_key_here"
MONGODB_URI="your_mongodb_connection_string" # Optional
JWT_SECRET="your_custom_jwt_secret" # Optional
```

### 3. Run the Development Server

Start the full-stack application (frontend + backend):

```bash
npm run dev
```

The app will be available at `http://localhost:3000`.

## Deployment

This application is built as a unified full-stack app (Express serving the Vite frontend). It can be easily deployed to platforms like Render, Railway, or Heroku.

1. Set the environment variables (`GEMINI_API_KEY`, `MONGODB_URI`, `JWT_SECRET`) in your hosting provider's dashboard.
2. The build command is `npm run build`.
3. The start command is `npm start`.

## Developer Credit

Developed by [Sravani Gorentla](https://www.linkedin.com/in/sravani-gorentla-196925345/).
