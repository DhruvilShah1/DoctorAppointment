import mongoose from "mongoose";

const userDataSchema = new mongoose.Schema(
  {
    ip: {
      type: String,
      required: true,
    },

    city: {
      type: String,
      default: null,
    },

    region: {
      type: String,
      default: null,
    },

    country: {
      type: String,
      default: null,
    },

    isp: {
      type: String,
      default: null,
    },

    latitude: {
      type: Number,
      default: null,
    },

    longitude: {
      type: Number,
      default: null,
    },

    page: {
      type: String,
      default: null,
    },

    userAgent: {
      type: String,
      default: null,
    },

    time: {
      type: Date,
      default: Date.now,
    },

    vercelCountry: {
      type: String,
      default: null,
    },

    vercelRegion: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("UserData", userDataSchema, "user_data");