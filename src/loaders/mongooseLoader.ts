import mongoose from 'mongoose';
import { Db } from 'mongodb';

export default async (): Promise<Db | undefined> => {
  mongoose.set('debug', true);
  const mongoURI =
    process.env.MONGODB_URI || 'mongodb://localhost:27017/chatmate-revamp';
  const connection = await mongoose.connect(mongoURI);
  return connection.connection.db;
};
