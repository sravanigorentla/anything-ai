const { GoogleGenerativeAI } = require('@google/generative-ai');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const { parseFile } = require('../utils/fileParser');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

const getConversations = async (req, res) => {
    try {
        const sessions = await Conversation.find({ user: req.user._id }).sort({ updatedAt: -1 });
        res.json(sessions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const createConversation = async (req, res) => {
    try {
        const chat = await Conversation.create({ user: req.user._id, title: req.body.title || 'New Chat' });
        res.status(201).json(chat);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteConversation = async (req, res) => {
    try {
        const chat = await Conversation.findById(req.params.id);
        if (!chat || chat.user.toString() !== req.user._id.toString()) {
            return res.status(404).json({ message: 'Conversation not found' });
        }
        await Message.deleteMany({ conversation: req.params.id });
        await Conversation.findByIdAndDelete(req.params.id);
        res.json({ message: 'Conversation deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getMessages = async (req, res) => {
    try {
        const messages = await Message.find({ conversation: req.params.id });
        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const sendMessage = async (req, res) => {
    const { content, conversationId } = req.body;
    const files = req.files || [];

    try {
        let conversation;
        if (conversationId && conversationId !== 'undefined' && conversationId !== 'null') {
            conversation = await Conversation.findById(conversationId);
        }

        if (!conversation) {
            conversation = await Conversation.create({ user: req.user._id, title: content.substring(0, 30) });
        }

        // Process attachments
        const attachments = [];
        for (const file of files) {
            const parsedContent = await parseFile(file);
            attachments.push({
                name: file.originalname,
                type: file.mimetype,
                content: parsedContent
            });
        }

        // Save user message
        const userMessage = await Message.create({
            conversation: conversation._id,
            role: 'user',
            content,
            attachments
        });

        // Update conversation timestamp
        conversation.updatedAt = Date.now();
        if (conversation.title === 'New Chat') {
            conversation.title = content.substring(0, 30);
        }
        await conversation.save();

        // Prepare context for Gemini
        const history = await Message.find({ conversation: conversation._id }).sort({ createdAt: 1 }).limit(10);

        const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

        // Build prompt with context and attachments
        let fullPrompt = "";
        if (attachments.length > 0) {
            fullPrompt += "The user has uploaded some documents. Here is their content:\n\n";
            attachments.forEach(att => {
                fullPrompt += `--- START OF FILE: ${att.name} ---\n${att.content}\n--- END OF FILE ---\n\n`;
            });
            fullPrompt += "Please use the information from these documents to answer the user's request if relevant.\n\n";
        }
        fullPrompt += content;

        console.log("SENDING PROMPT TO GEMINI:", fullPrompt);

        const chatSession = model.startChat({
            history: history.slice(0, -1).map(m => ({
                role: m.role === 'user' ? 'user' : 'model',
                parts: [{ text: m.content || " " }],
            })),
        });

        const result = await chatSession.sendMessage(fullPrompt);
        const responseText = result.response.text();

        // Save AI message
        const aiMessage = await Message.create({
            conversation: conversation._id,
            role: 'assistant',
            content: responseText
        });

        res.json({ userMessage, aiMessage });
    } catch (error) {
        console.error('SERVER ERROR:', error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getConversations, createConversation, deleteConversation, getMessages, sendMessage };
