import mongoose from "mongoose";

const transportRouteSchema = new mongoose.Schema(
  {
    busNumber: { type: String, required: true, trim: true },
    routeName: { type: String, required: true, trim: true },
    stops: {
      type: [String],
      default: [],
      set: (stops) =>
        Array.isArray(stops)
          ? stops.map((stop) => String(stop).trim()).filter(Boolean)
          : [],
    },
  },
  { _id: false }
);

const additionalContentSchema = new mongoose.Schema(
  {
    routes: { type: [transportRouteSchema], default: [] },
  },
  { _id: false }
);

const studentLifeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ["clubs", "sports", "cultural", "hostel", "transport"],
      trim: true,
    },
    imageUrl: { type: String, default: "", trim: true },
    publicId: { type: String, default: null, trim: true },
    additionalContent: { type: additionalContentSchema, default: null },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("StudentLife", studentLifeSchema);
