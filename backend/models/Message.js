const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    conversation: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Conversation',
        required: true,
    },
    role: {
        type: String,
        enum: ['user', 'assistant'],
        required: true,
    },
    content: {
        type: String,
        required: true,
    },
    attachments: [{
        name: String,
        type: String,
        content: String, // Store parsed content for AI context
    }],
}, { timestamps: true });

module.exports = mongoose.model('Message', messageSchema);
