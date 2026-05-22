import Faculty from "../models/Faculty.js";
import {
  createAssetRecord,
  deleteAssetRecord,
  updateAssetRecord,
} from "./assetRecordService.js";

const notFoundMessage = "Faculty member not found";

export const getAllFaculty = async () =>
  Faculty.find().sort({ displayOrder: 1, department: 1, name: 1 });

export const createFaculty = async (payload) =>
  createAssetRecord(Faculty, payload);

export const updateFaculty = async (id, payload) =>
  updateAssetRecord(Faculty, id, payload, notFoundMessage);

export const deleteFaculty = async (id) =>
  deleteAssetRecord(Faculty, id, notFoundMessage);
