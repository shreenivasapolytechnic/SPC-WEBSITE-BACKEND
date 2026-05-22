import mongoose from "mongoose";

const companyPlacementSchema = new mongoose.Schema(
  {
    company: { type: String, required: true, trim: true },
    count: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const branchPlacementSchema = new mongoose.Schema(
  {
    branch: { type: String, required: true, trim: true },
    studentStrength: { type: Number, required: true, min: 0 },
    companies: { type: [companyPlacementSchema], default: [] },
    placedQty: { type: Number, required: true, min: 0 },
    displayOrder: { type: Number, default: 0 },
  },
  { _id: false }
);

const placementSchema = new mongoose.Schema(
  {
    academicYear: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: [/^\d{4}-\d{4}$/, "academicYear must use YYYY-YYYY format"],
    },
    records: { type: [branchPlacementSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model("Placement", placementSchema);
