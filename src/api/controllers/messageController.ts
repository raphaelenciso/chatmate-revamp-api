import { Conversation } from '../../models/Conversation';
import { Message } from '../../models/Message';
import { Request, Response } from 'express';

export const postMessage = async (req: Request, res: Response) => {
  const { conversation, sender, content } = req.body;

  const message = await Message.create({
    conversation,
    sender,
    content,
  });

  // Update conversation's lastMessage field
  await Conversation.findByIdAndUpdate(conversation, {
    lastMessage: message._id,
  });

  res.status(201).json(message);
};
