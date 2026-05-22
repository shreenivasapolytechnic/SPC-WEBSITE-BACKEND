import { v2 as cloudinary } from "cloudinary";

const requiredEnvVars = [
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
];

let isConfigured = false;

export const hasCloudinaryConfig = () =>
  requiredEnvVars.every((envVar) => Boolean(process.env[envVar]));

export const getCloudinary = () => {
  if (!hasCloudinaryConfig()) {
    throw Object.assign(new Error("Cloudinary configuration is missing"), {
      statusCode: 500,
    });
  }

  if (!isConfigured) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    isConfigured = true;
  }

  return cloudinary;
};
