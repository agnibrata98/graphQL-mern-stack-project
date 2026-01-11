import mongoose from "mongoose";

export const connectDB = async (): Promise<void> => {
  await mongoose.connect(process.env.DB_URI!);
  console.log("MongoDB connected");
};
