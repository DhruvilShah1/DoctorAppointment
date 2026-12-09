
import mongoose from "mongoose";

const RagSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: "medical_rag",
    },

    enabled: {
      type: Boolean,
      default: false,
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    collection: "rag_settings",
    versionKey: false,
  }
);

const Rag = mongoose.model("Rag", RagSchema);

export default Rag;
