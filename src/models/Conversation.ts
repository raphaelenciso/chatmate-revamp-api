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
    participants: {
      type: [
        {
          type: Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
      ],
      required: true,
      unique: true,
    },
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

// Pre-save middleware to sort participants for consistent uniqueness checking
conversationSchema.pre('save', function (next) {
  // Sort participants array to ensure consistent order for uniqueness
  this.participants.sort((a, b) => a.toString().localeCompare(b.toString()));
  next();
});

// Ensure uniqueness of participant combinations

const Conversation = mongoose.model<IConversationDocument>(
  'Conversation',
  conversationSchema
);

export { Conversation };
