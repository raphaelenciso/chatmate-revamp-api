import { Router } from 'express';
import {
  getConversations,
  postConversation,
} from '../controllers/conversationController';
import { protect } from '../middleware/auth';

const router = Router();

router.get('/', protect, getConversations);
router.post('/', protect, postConversation);

export default router;
