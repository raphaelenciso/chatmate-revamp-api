import { errorHandler } from '../middleware/errorHandler';
import { notFound } from '../middleware/notFound';
import cors from 'cors';
import { Application, json, urlencoded } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import userRoutes from '../routes/userRoutes';
import conversationRoutes from '../routes/conversationRoutes';
import messageRoutes from '../routes/messageRoutes';
import authRoutes from '../routes/authRoutes';

export default async ({ app }: { app: Application }) => {
  app.use(helmet()); // Security headers
  app.use(morgan('combined')); // Logging
  app.use(
    cors({
      origin: process.env.ALLOWED_ORIGINS?.split(',') || [
        'http://localhost:3000',
      ],
      credentials: true,
    })
  );
  app.use(json({ limit: '10mb' }));
  app.use(urlencoded({ extended: true, limit: '10mb' }));

  // API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/conversations', conversationRoutes);
  app.use('/api/messages', messageRoutes);

  // Health check endpoint
  app.get('/health', (req, res) => {
    res.status(200).json({
      status: 'OK',
      message: 'Server is running',
      timestamp: new Date().toISOString(),
    });
  });

  // Error handling middleware
  app.use(notFound);
  app.use(errorHandler);
};
