import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    from: {
      type: String,
      required: true,
    },
    text: {
      type: String,
      required: true,
    },

    // 🔥 NEW: chat session
    sessionId: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const Message = mongoose.model("Message", messageSchema);
export default Message;
