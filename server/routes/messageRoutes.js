import { Router } from 'express';
import {
  getConversations,
  markConversationRead,
  sendMessage,
  startOrGetConversation,
} from '../controllers/messageController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/conversations', getConversations);
router.post('/conversations', startOrGetConversation);
router.post('/conversations/:conversationKey', sendMessage);
router.patch('/conversations/:conversationKey/read', markConversationRead);

export default router;
