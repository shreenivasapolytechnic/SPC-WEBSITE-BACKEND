import Placement from "../models/Placement.js";

const notFoundMessage = "Placement year not found";

export const getAllPlacements = async () =>
  Placement.find().sort({ academicYear: -1 });

export const getPlacementByAcademicYear = async (academicYear) => {
  const placement = await Placement.findOne({ academicYear });

  if (!placement) {
    throw Object.assign(new Error(notFoundMessage), { statusCode: 404 });
  }

  return placement;
};

export const createPlacement = async (payload) => Placement.create(payload);

export const updatePlacement = async (academicYear, payload) => {
  const placement = await Placement.findOneAndUpdate({ academicYear }, payload, {
    new: true,
    runValidators: true,
  });

  if (!placement) {
    throw Object.assign(new Error(notFoundMessage), { statusCode: 404 });
  }

  return placement;
};

export const deletePlacement = async (academicYear) => {
  const placement = await Placement.findOne({ academicYear });

  if (!placement) {
    throw Object.assign(new Error(notFoundMessage), { statusCode: 404 });
  }

  await placement.deleteOne();
  return true;
};
