import express from 'express';
import { getChatHistory, sendMessageRest } from '../controllers/chatController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/:projectId', getChatHistory);
router.post('/:projectId', sendMessageRest);

export default router;
