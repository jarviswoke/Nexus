import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      // fail fast (5s) instead of hanging 30s when the cluster is unreachable
      serverSelectionTimeoutMS: 5000,
    });
    console.log("MongoDB connected, database:", mongoose.connection.name);
  } catch (error) {
    console.log("MongoDB connection error:", error.message);
  }
};