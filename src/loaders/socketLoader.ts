import { Server } from 'socket.io';
import { authenticateSocket } from '../api/middleware/auth';
import { socketController } from '../api/controllers/socketController';

export default async ({ ioServer }: { ioServer: Server }) => {
  // To do refresh token if invalid
  ioServer.use(authenticateSocket);
  ioServer.on('connection', (socket) => {
    socketController(socket, ioServer);
  });
};
