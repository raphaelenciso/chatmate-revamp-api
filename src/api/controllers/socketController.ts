import { AuthenticatedSocket } from '../../types/IAuth';
import { User } from '../../models/User';
import { Server } from 'socket.io';
import { Conversation } from '../../models/Conversation';
import { IMessage } from '@/models/Message';

export const socketController = async (
  socket: AuthenticatedSocket,
  ioServer: Server
) => {
  console.log(`User ${socket.userId} connected`);
  await User.findByIdAndUpdate(socket.userId, {
    isOnline: true,
    lastSeen: new Date(),
  });

  // Get all conversations for the user and join their presence to detect online status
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

  socket.on('join-conversation', async (conversationId: string) => {
    console.log('join-conversation', conversationId);
    socket.join(conversationId);

    // Log all rooms this socket has joined
    const rooms = Array.from(socket.rooms);
    console.log(`Socket ${socket.id} is in rooms:`, rooms);
  });

  socket.on('leave-conversation', async (conversationId: string) => {
    const rooms = Array.from(socket.rooms);
    console.log(`Socket ${socket.id} is in rooms:`, rooms);

    if (rooms.includes(conversationId)) {
      console.log('leave-conversation', conversationId);
      socket.leave(conversationId);
    }
  });

  socket.on('send-message', async (data: IMessage) => {
    console.log(data);
    // Broadcast to all users in the conversation except the sender
    socket.broadcast
      .to(data.conversation.toString())
      .emit('message-received', data);
  });
};
