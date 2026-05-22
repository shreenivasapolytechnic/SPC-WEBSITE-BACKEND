import path from "path";
import { fileURLToPath } from "url";
import NewsEvent from "../models/NewsEvent.js";
import {
  deleteImageFromCloudinary,
  uploadImageToCloudinary,
} from "./cloudinaryService.js";
import { removeLocalFile } from "./fileService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.join(__dirname, "..", "uploads");

const resolveLegacyUploadPath = (imageUrl) => {
  if (!imageUrl || !imageUrl.startsWith("/uploads/")) {
    return null;
  }

  return path.join(uploadDir, path.basename(imageUrl));
};

const removeStoredAsset = async ({ publicId, imageUrl }) => {
  if (publicId) {
    await deleteImageFromCloudinary(publicId);
    return;
  }

  await removeLocalFile(resolveLegacyUploadPath(imageUrl));
};

const normalizePayload = (payload) => ({
  title: payload.title,
  description: payload.description,
  category: payload.category,
  pdfLink: payload.pdfLink,
  isPinned: payload.isPinned,
  eventDate: payload.eventDate,
});

export const getAllNewsEvents = async () =>
  NewsEvent.find().sort({ isPinned: -1, eventDate: -1, createdAt: -1 });

export const getLatestNewsEvents = async (limit = 6) =>
  NewsEvent.find().sort({ isPinned: -1, createdAt: -1 }).limit(limit);

export const createNewsEvent = async ({ file, ...payload }) => {
  let uploadedAsset;

  try {
    if (file?.path) {
      uploadedAsset = await uploadImageToCloudinary(file.path);
    }

    const newsEvent = new NewsEvent({
      ...normalizePayload(payload),
      imageUrl: uploadedAsset?.imageUrl || payload.imageUrl || "",
      publicId: uploadedAsset?.publicId || null,
    });

    return await newsEvent.save();
  } catch (error) {
    if (uploadedAsset?.publicId) {
      await deleteImageFromCloudinary(uploadedAsset.publicId).catch(
        (cleanupError) => {
          console.error("Failed to clean uploaded Cloudinary asset:", cleanupError);
        }
      );
    }

    throw error;
  } finally {
    await removeLocalFile(file?.path);
  }
};

export const updateNewsEvent = async (id, { file, ...payload }) => {
  const newsEvent = await NewsEvent.findById(id);

  if (!newsEvent) {
    await removeLocalFile(file?.path);
    throw Object.assign(new Error("News/event item not found"), {
      statusCode: 404,
    });
  }

  const previousAsset = {
    publicId: newsEvent.publicId,
    imageUrl: newsEvent.imageUrl,
  };
  let uploadedAsset;

  Object.entries(normalizePayload(payload)).forEach(([key, value]) => {
    if (value !== undefined) {
      newsEvent[key] = value;
    }
  });

  try {
    if (file?.path) {
      uploadedAsset = await uploadImageToCloudinary(file.path);
      newsEvent.imageUrl = uploadedAsset.imageUrl;
      newsEvent.publicId = uploadedAsset.publicId;
    }

    if (payload.imageUrl !== undefined && !uploadedAsset) {
      newsEvent.imageUrl = payload.imageUrl;
      newsEvent.publicId = null;
    }

    const updatedNewsEvent = await newsEvent.save();

    if (uploadedAsset) {
      await removeStoredAsset(previousAsset).catch((cleanupError) => {
        console.error("Failed to remove previous stored image:", cleanupError);
      });
    }

    return updatedNewsEvent;
  } catch (error) {
    if (uploadedAsset?.publicId) {
      await deleteImageFromCloudinary(uploadedAsset.publicId).catch(
        (cleanupError) => {
          console.error("Failed to clean replacement Cloudinary asset:", cleanupError);
        }
      );
    }

    throw error;
  } finally {
    await removeLocalFile(file?.path);
  }
};

export const deleteNewsEvent = async (id) => {
  const newsEvent = await NewsEvent.findById(id);

  if (!newsEvent) {
    throw Object.assign(new Error("News/event item not found"), {
      statusCode: 404,
    });
  }

  await removeStoredAsset(newsEvent);
  await newsEvent.deleteOne();

  return true;
};
