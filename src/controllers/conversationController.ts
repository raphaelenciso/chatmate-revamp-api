import { AuthenticatedRequest, AuthRequest } from '@/types';
import { Conversation } from '../models/Conversation';
import { Response } from 'express';

export const postConversation = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  const { participants } = req.body;
  const currentUserId = req.user!.id; // Access the authenticated user's ID

  // Ensure the current user is included in participants
  const allParticipants = participants.includes(currentUserId)
    ? participants
    : [...participants, currentUserId];

  const conversation = await Conversation.create({
    participants: allParticipants,
  });

  res.status(201).json(conversation);
};

export const getConversations = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  const userId = req.user?.id; // Access the authenticated user's ID

  // Find conversations where the current user is a participant
  const conversations = await Conversation.find({
    participants: userId,
  })
    .select('participants lastMessage')
    .populate({
      path: 'participants',
      match: { _id: { $ne: userId } },
      select: 'username avatar isOnline lastSeen',
    })
    .populate({
      path: 'lastMessage',
      select: 'content readBy',
      populate: {
        path: 'sender',
        select: 'id',
      },
    });

  res.status(200).json(conversations);
};
