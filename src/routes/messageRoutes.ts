import { Router } from 'express';
import { protect } from '../middleware/auth';
import { postMessage } from '../controllers/messageController';

const router = Router();

router.post('/', protect, postMessage);

export default router;
