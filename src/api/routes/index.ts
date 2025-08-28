import { Router } from 'express';
import authRoutes from './authRoutes';
import userRoutes from './userRoutes';
import conversationRoutes from './conversationRoutes';
import messageRoutes from './messageRoutes';

/**
 * API routes router - groups all API routes under /api prefix
 */
const router = Router();

// Mount individual route modules
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/conversations', conversationRoutes);
router.use('/messages', messageRoutes);

export default router;
