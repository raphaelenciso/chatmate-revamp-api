import { Conversation } from '../../models/Conversation';
import { Message } from '../../models/Message';
import { Request, Response } from 'express';
import { AppError } from '../middleware/errorHandler';
import { asyncHandler } from '../../utils/asyncHandler';

export const postMessage = asyncHandler(async (req: Request, res: Response) => {
  const { conversation, sender, content } = req.body;

  // Create the message first
  const newMessage = await Message.create({
    conversation,
    sender,
    content,
  });

  // Then populate the sender field
  const message = await Message.findById(newMessage._id).populate('sender');

  if (!message) {
    throw new AppError('Message not found after creation', 500);
  }

  // Update conversation's lastMessage field
  await Conversation.findByIdAndUpdate(conversation, {
    lastMessage: {
      content: message.content,
      sender: message.sender,
      timestamp: Date.now(),
    },
  });

  res.status(201).json({
    success: true,
    data: message,
  });
});

export const getMessagesByConversationId = asyncHandler(
  async (req: Request, res: Response) => {
    const { conversationId } = req.params;

    const messages = await Message.find({
      conversation: conversationId,
    }).populate('sender');

    res.status(200).json({
      success: true,
      data: messages,
    });
  }
);
