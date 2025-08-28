import mongoose, { Document, Schema, Types } from 'mongoose';
import { IUser } from './User';
import { IConversation } from './Conversation';

export interface IMessage {
  _id: Types.ObjectId;
  conversation: Types.ObjectId | IConversation;
  sender: Types.ObjectId | IUser;
  content: string;
  timestamp: Date;
  readBy: Array<{
    user: string;
    readAt: Date;
  }>;
}

export interface IMessageDocument extends Omit<IMessage, '_id'>, Document {}

const messageSchema = new Schema<IMessageDocument>(
  {
    conversation: {
      type: Schema.Types.ObjectId,
      ref: 'Conversation',
      required: true,
    },
    sender: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true },
    readBy: [
      {
        user: { type: Schema.Types.ObjectId, ref: 'User' },
        readAt: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc: any, ret: any) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
      },
    },
  }
);

const Message = mongoose.model<IMessageDocument>('Message', messageSchema);

export { Message };
