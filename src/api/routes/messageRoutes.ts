import { Router } from 'express';
import { protect } from '../middleware/auth';
import {
  getMessagesByConversationId,
  postMessage,
} from '../controllers/messageController';

const router = Router();

router.post('/', protect, postMessage);
router.get('/:conversationId', protect, getMessagesByConversationId);

export default router;
