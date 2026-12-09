
import Rag from "../Model/RagSchema.js";

// ==========================================
// GET RAG STATUS
// ==========================================

export const getRagStatus = async (req, res) => {
  try {
    let rag = await Rag.findById("medical_rag")
      .populate("updatedBy", "name email");

    // Create default settings if not available
    if (!rag) {
      rag = await Rag.create({
        _id: "medical_rag",
        enabled: false,
        updatedBy: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: "RAG status fetched successfully",
      enabled: rag.enabled,
      updatedBy: rag.updatedBy,
      updatedAt: rag.updatedAt,
    });

  } catch (error) {
    console.error("RAG Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch RAG status",
    });
  }
};


// ==========================================
// ENABLE / DISABLE RAG
// ==========================================

export const updateRagStatus = async (req, res) => {
  try {
    const { enabled } = req.body;

    // Validate input
    if (typeof enabled !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Please provide enabled: true or false",
      });
    }

    // Get logged-in Admin ID
    const adminId = req.user?.id || req.user?._id;

    if (!adminId) {
      return res.status(401).json({
        success: false,
        message: "Admin authentication required",
      });
    }

    // Update MongoDB
    const rag = await Rag.findByIdAndUpdate(
      "medical_rag",
      {
        $set: {
          enabled,
          updatedBy: adminId,
          updatedAt: new Date(),
        },
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
        runValidators: true,
      }
    ).populate("updatedBy", "name email");

    return res.status(200).json({
      success: true,
      message: enabled
        ? "Medical RAG Enabled Successfully"
        : "Medical RAG Disabled Successfully",
      enabled: rag.enabled,
      updatedBy: rag.updatedBy,
      updatedAt: rag.updatedAt,
    });

  } catch (error) {
    console.error("RAG Update Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update RAG status",
    });
  }
};
