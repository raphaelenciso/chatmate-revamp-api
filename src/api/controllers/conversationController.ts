import { AuthenticatedRequest } from '@/types/IAuth';
import { Conversation } from '../../models/Conversation';
import { Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';

export const postConversation = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const { participants, lastMessage } = req.body;
    const currentUserId = req.user!.id; // Access the authenticated user's ID

    // Ensure the current user is included in participants
    const allParticipants = participants.includes(currentUserId)
      ? participants
      : [...participants, currentUserId];

    const conversation = await Conversation.create({
      participants: allParticipants,
      lastMessage: {
        content: lastMessage.content,
        sender: lastMessage.sender,
      },
    });

    res.status(201).json({
      success: true,
      data: conversation,
    });
  }
);

export const getConversations = async (
  req: AuthenticatedRequest,
  res: Response
) => {
  // Handle array of participant IDs from query params
  const participantsIds = req.query.participantsIds as string[];
  const userId = req.user?.id;

  const allParticipants = [req.user?.id];

  if (participantsIds) {
    allParticipants.push(...participantsIds);
  }

  // Find conversations where all specified participants are included
  const conversations = await Conversation.find({
    participants: { $all: allParticipants },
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

  res.status(200).json({
    success: true,
    data: conversations,
  });
};

export const getConversationById = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const { conversationId } = req.params;
    const conversation = await Conversation.findById(conversationId).populate({
      path: 'messages',
      select: 'content sender createdAt',
      populate: {
        path: 'sender',
        select: 'username avatar isOnline lastSeen',
      },
    });
    res.status(200).json({
      success: true,
      data: conversation,
    });
  }
);
