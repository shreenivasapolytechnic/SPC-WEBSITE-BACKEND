import mongoose from "mongoose";

const newsEventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ["news", "event"],
      trim: true,
    },
    imageUrl: { type: String, default: "", trim: true },
    publicId: { type: String, default: null, trim: true },
    pdfLink: { type: String, default: "", trim: true },
    isPinned: { type: Boolean, default: false },
    eventDate: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model("NewsEvent", newsEventSchema);
