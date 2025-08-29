import { AuthenticatedSocket } from '../../types/IAuth';
import { User } from '../../models/User';
import { Server } from 'socket.io';
import { Conversation } from '../../models/Conversation';

export const socketController = async (
  socket: AuthenticatedSocket,
  ioServer: Server
) => {
  console.log(`User ${socket.userId} connected`);
  await User.findByIdAndUpdate(socket.userId, {
    isOnline: true,
    lastSeen: new Date(),
  });
  const conversations = await Conversation.find({
    participants: { $all: [socket.userId] },
  }).select({
    participants: { $elemMatch: { $ne: socket.userId } },
  });

  conversations.forEach((conversation: any) => {
    socket.join(`presence:${conversation.participants[0]._id}`);
  });

  ioServer.to(`presence:${socket.userId}`).emit('user-online', socket.userId);

  // socket.socket.on('presence-update', async (data: { isOnline: boolean }) => {
  //   const { isOnline } = data;
  //   await User.findByIdAndUpdate(socket.userId, {
  //     isOnline,
  //     lastSeen: new Date(),
  //   });
  // });

  socket.on('disconnect', async () => {
    console.log(`User ${socket.userId} disconnected`);
    await User.findByIdAndUpdate(socket.userId, {
      isOnline: false,
      lastSeen: new Date(),
    });
    ioServer
      .to(`presence:${socket.userId}`)
      .emit('user-offline', socket.userId);
  });

  socket.on('join-conversation', async (data: { conversationId: string }) => {
    const { conversationId } = data;
    socket.join(conversationId);
  });
};
