import { Server } from 'socket.io';
import { authenticateSocket } from '../middleware/auth';
import { socketController } from '../controllers/socketController';

export default async ({ ioServer }: { ioServer: Server }) => {
  // To do refresh token if invalid
  ioServer.use(authenticateSocket);
  ioServer.on('connection', socketController);
};
