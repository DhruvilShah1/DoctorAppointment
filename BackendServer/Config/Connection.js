import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || process.env.MONGODB_URL;

    if (!uri) {
      throw new Error("MONGODB_URI (or MONGODB_URL) is missing");
    }

    await mongoose.connect(uri, {
      dbName: "test"
    });

    console.log("✅ MongoDB connected successfully");

  } catch (error) {
    console.error("❌ MongoDB connection failed:");
    console.error(error);

    throw error;
  }
};