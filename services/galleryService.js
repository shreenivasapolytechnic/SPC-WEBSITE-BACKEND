import Gallery from "../models/Gallery.js";
import path from "path";
import { fileURLToPath } from "url";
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

export const getAllImages = async () => Gallery.find().sort({ createdAt: -1 });

export const createImage = async ({ title, category, file }) => {
  if (!file?.path) {
    throw Object.assign(new Error("Image file is required"), { statusCode: 400 });
  }

  let uploadedAsset;

  try {
    uploadedAsset = await uploadImageToCloudinary(file.path);

    const image = new Gallery({
      title,
      category,
      imageUrl: uploadedAsset.imageUrl,
      publicId: uploadedAsset.publicId,
    });

    return await image.save();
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
    await removeLocalFile(file.path);
  }
};

export const updateImage = async (id, { title, category, file }) => {
  const image = await Gallery.findById(id);

  if (!image) {
    await removeLocalFile(file?.path);
    throw Object.assign(new Error("Image not found"), { statusCode: 404 });
  }

  const previousAsset = {
    publicId: image.publicId,
    imageUrl: image.imageUrl,
  };
  let uploadedAsset;

  if (title !== undefined) image.title = title;
  if (category !== undefined) image.category = category;

  try {
    if (file?.path) {
      uploadedAsset = await uploadImageToCloudinary(file.path);
      image.imageUrl = uploadedAsset.imageUrl;
      image.publicId = uploadedAsset.publicId;
    }

    const updatedImage = await image.save();

    if (uploadedAsset) {
      await removeStoredAsset(previousAsset).catch((cleanupError) => {
        console.error("Failed to remove previous stored image:", cleanupError);
      });
    }

    return updatedImage;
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

export const deleteImage = async (id) => {
  const image = await Gallery.findById(id);

  if (!image) {
    throw Object.assign(new Error("Image not found"), { statusCode: 404 });
  }

  await removeStoredAsset(image);
  await image.deleteOne();

  return true;
};
