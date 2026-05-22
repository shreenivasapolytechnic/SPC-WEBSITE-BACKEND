import { getCloudinary } from "../config/cloudinary.js";

const defaultFolder =
  process.env.CLOUDINARY_FOLDER || "shreenivasa-polytechnic/gallery";

export const uploadImageToCloudinary = async (filePath) => {
  if (!filePath) {
    throw Object.assign(new Error("Image file is required"), { statusCode: 400 });
  }

  const cloudinary = getCloudinary();
  const result = await cloudinary.uploader.upload(filePath, {
    folder: defaultFolder,
    resource_type: "image",
  });

  return {
    imageUrl: result.secure_url,
    publicId: result.public_id,
  };
};

export const deleteImageFromCloudinary = async (publicId) => {
  if (!publicId) {
    return null;
  }

  const cloudinary = getCloudinary();
  const result = await cloudinary.uploader.destroy(publicId, {
    resource_type: "image",
  });

  if (result.result !== "ok" && result.result !== "not found") {
    throw Object.assign(new Error("Failed to delete image from Cloudinary"), {
      statusCode: 502,
    });
  }

  return result;
};
