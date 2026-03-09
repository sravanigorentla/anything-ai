const express = require('express');
const multer = require('multer');
const { protect } = require('../middleware/authMiddleware');
const {
    getConversations,
    createConversation,
    deleteConversation,
    getMessages,
    sendMessage
} = require('../controllers/chatController');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.use(protect);

router.get('/conversations', getConversations);
router.post('/conversations', createConversation);
router.delete('/conversations/:id', deleteConversation);
router.get('/messages/:id', getMessages);
router.post('/send', upload.array('files'), sendMessage);

module.exports = router;
