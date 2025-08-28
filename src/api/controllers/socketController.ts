import { AuthenticatedSocket } from '@/types/IAuth';
import { User } from '../../models/User';

export const socketController = async (socket: AuthenticatedSocket) => {
  console.log(`User ${socket.userId} connected`);
  await User.findByIdAndUpdate(socket.userId, {
    isOnline: true,
    lastSeen: new Date(),
  });

  socket.broadcast.emit('user-online', socket.userId);

  socket.on('disconnect', async () => {
    console.log(`User ${socket.userId} disconnected`);
    await User.findByIdAndUpdate(socket.userId, {
      isOnline: false,
      lastSeen: new Date(),
    });
    socket.broadcast.emit('user-offline', socket.userId);
  });

  socket.on('join-conversation', async (data: { conversationId: string }) => {
    const { conversationId } = data;
    socket.join(conversationId);
  });
};
