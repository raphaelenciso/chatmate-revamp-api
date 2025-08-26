import { Types } from 'mongoose';

export interface IMessage {
  _id: string;
  conversation: Types.ObjectId;
  sender: Types.ObjectId;
  content: string;
  timestamp: Date;
  readBy: Array<{
    user: Types.ObjectId;
    readAt: Date;
  }>;
}
