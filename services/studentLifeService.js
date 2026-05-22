import StudentLife from "../models/StudentLife.js";
import {
  createAssetRecord,
  deleteAssetRecord,
  updateAssetRecord,
} from "./assetRecordService.js";
import { removeLocalFile } from "./fileService.js";

const notFoundMessage = "Student life item not found";

export const getAllStudentLifeItems = async ({ category } = {}) => {
  const query = category ? { category } : {};
  return StudentLife.find(query).sort({ displayOrder: 1, createdAt: -1 });
};

export const createStudentLifeItem = async (payload) =>
  createAssetRecord(StudentLife, payload);

export const updateStudentLifeItem = async (id, payload) => {
  const existingItem = await StudentLife.findById(id).select("category publicId imageUrl");

  if (
    (existingItem?.category === "transport" || payload.category === "transport") &&
    payload.file?.path
  ) {
    await removeLocalFile(payload.file.path);
    throw Object.assign(new Error("Transport records do not support image uploads"), {
      statusCode: 400,
    });
  }

  return updateAssetRecord(StudentLife, id, payload, notFoundMessage);
};

export const deleteStudentLifeItem = async (id) =>
  deleteAssetRecord(StudentLife, id, notFoundMessage);
