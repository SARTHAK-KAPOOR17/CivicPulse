import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectMongo() {
  if (mongoose.connection.readyState === 0) await mongoose.connect(env.MONGO_URL);
  return mongoose.connection;
}
export { mongoose };
