import mongoose, { Document, Schema, Types } from 'mongoose';
import { IUser } from './User';

export interface IConversation {
  _id: Types.ObjectId;
  participants: Types.ObjectId[] | IUser[];
  lastMessage?: {
    content: string;
    sender: Types.ObjectId | IUser;
    timestamp: Date;
  };
}

export interface IConversationDocument
  extends Omit<IConversation, '_id'>,
    Document {}

const conversationSchema = new Schema<IConversationDocument>(
  {
    participants: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        validate: {
          validator: async function (this: any) {
            // Get unique participants count
            const uniqueParticipants = new Set(this.participants);
            // Validate minimum 2 unique participants
            return uniqueParticipants.size >= 2;
          },
          message: 'Conversation must have at least 2 unique participants',
        },
        unique: true,
      },
    ],
    lastMessage: {
      content: {
        type: String,
        required: true,
      },
      sender: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
      timestamp: {
        type: Date,
        default: Date.now,
      },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc: any, ret: any) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        delete ret.password;
        return ret;
      },
    },
  }
);

const Conversation = mongoose.model<IConversationDocument>(
  'Conversation',
  conversationSchema
);

Conversation.createIndexes();

export { Conversation };
