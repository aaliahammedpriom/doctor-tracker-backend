import mongoose from "mongoose";
import { env } from "./env";

export const connectDB = async (): Promise<void> => {
  if (!env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not defined in environment variables");
  }
  await mongoose.connect(env.MONGODB_URI);
  console.log("MongoDB connected successfully");
};

