import { Conversation } from '../../models/Conversation';
import { Message } from '../../models/Message';
import { Request, Response } from 'express';
import { AppError } from '../middleware/errorHandler';
import { asyncHandler } from '../../utils/asyncHandler';

export const postMessage = asyncHandler(async (req: Request, res: Response) => {
  const { conversation, sender, content } = req.body;

  const message = await Message.create({
    conversation,
    sender,
    content,
  });

  // Update conversation's lastMessage field
  await Conversation.findByIdAndUpdate(conversation, {
    lastMessage: {
      content: message.content,
      sender: message.sender,
      timestamp: Date.now(),
    },
  });

  res.status(201).json(message);
});

export const getMessagesByConversationId = async (
  req: Request,
  res: Response
) => {
  const { conversationId } = req.query;

  const conversation = await Conversation.findById(conversationId);

  if (!conversation) {
    throw new AppError('Conversation not found', 404);
  }

  const messages = await Message.find({ conversation });

  res.status(200).json({
    success: true,
    data: messages,
  });
};
