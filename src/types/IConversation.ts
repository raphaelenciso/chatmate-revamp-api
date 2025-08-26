export interface IConversation {
  _id: string;
  participants: string[];
  lastMessage?: {
    content: string;
    sender: string;
    timestamp: Date;
  };
}
