import Notice from "../models/Notice.js";
import {
  createAssetRecord,
  deleteAssetRecord,
  updateAssetRecord,
} from "./assetRecordService.js";

const notFoundMessage = "Notice not found";

export const getAllNotices = async () =>
  Notice.find().sort({ isPinned: -1, publishedAt: -1, createdAt: -1 });

export const createNotice = async (payload) => createAssetRecord(Notice, payload);

export const updateNotice = async (id, payload) =>
  updateAssetRecord(Notice, id, payload, notFoundMessage);

export const deleteNotice = async (id) =>
  deleteAssetRecord(Notice, id, notFoundMessage);
