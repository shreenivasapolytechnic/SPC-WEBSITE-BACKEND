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

const pickDefinedFields = (payload) =>
  Object.fromEntries(
    Object.entries(payload).filter(([, value]) => value !== undefined)
  );

export const createAssetRecord = async (Model, { file, ...payload }) => {
  let uploadedAsset;

  try {
    if (file?.path) {
      uploadedAsset = await uploadImageToCloudinary(file.path);
    }

    const record = new Model({
      ...pickDefinedFields(payload),
      imageUrl: uploadedAsset?.imageUrl || payload.imageUrl || "",
      publicId: uploadedAsset?.publicId || null,
    });

    return await record.save();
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

export const updateAssetRecord = async (
  Model,
  id,
  { file, ...payload },
  notFoundMessage
) => {
  const record = await Model.findById(id);

  if (!record) {
    await removeLocalFile(file?.path);
    throw Object.assign(new Error(notFoundMessage), { statusCode: 404 });
  }

  const previousAsset = {
    publicId: record.publicId,
    imageUrl: record.imageUrl,
  };
  let uploadedAsset;

  Object.entries(pickDefinedFields(payload)).forEach(([key, value]) => {
    record[key] = value;
  });

  try {
    if (file?.path) {
      uploadedAsset = await uploadImageToCloudinary(file.path);
      record.imageUrl = uploadedAsset.imageUrl;
      record.publicId = uploadedAsset.publicId;
    }

    if (payload.imageUrl !== undefined && !uploadedAsset) {
      record.imageUrl = payload.imageUrl;
      record.publicId = null;
    }

    const updatedRecord = await record.save();

    if (uploadedAsset || payload.imageUrl !== undefined) {
      await removeStoredAsset(previousAsset).catch((cleanupError) => {
        console.error("Failed to remove previous stored image:", cleanupError);
      });
    }

    return updatedRecord;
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

export const deleteAssetRecord = async (Model, id, notFoundMessage) => {
  const record = await Model.findById(id);

  if (!record) {
    throw Object.assign(new Error(notFoundMessage), { statusCode: 404 });
  }

  await removeStoredAsset(record);
  await record.deleteOne();

  return true;
};
