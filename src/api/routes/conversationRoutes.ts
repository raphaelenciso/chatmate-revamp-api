import { Router } from 'express';
import {
  getConversationById,
  getConversations,
  postConversation,
} from '../controllers/conversationController';
import { protect } from '../middleware/auth';

const router = Router();

router.get('/', protect, getConversations);
router.get('/:conversationId', protect, getConversationById);
router.post('/', protect, postConversation);

export default router;
