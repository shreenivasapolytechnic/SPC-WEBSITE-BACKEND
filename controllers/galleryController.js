import { asyncWrapper } from "../middleware/asyncWrapper.js";
import {
  getAllImages,
  createImage,
  updateImage,
  deleteImage,
} from "../services/galleryService.js";
import { removeUploadedFile } from "../services/fileService.js";

/**
 * @desc    Get all gallery images
 * @route   GET /api/gallery
 * @access  Public
 */
export const getGallery = asyncWrapper(async (req, res) => {
  const images = await getAllImages();
  res.status(200).json({
    success: true,
    count: images.length,
    data: images,
  });
});

/**
 * @desc    Upload a new gallery image
 * @route   POST /api/gallery
 * @access  Private/Admin
 */
export const uploadGalleryImage = asyncWrapper(async (req, res) => {
  const title = req.body.title?.trim();
  const category = req.body.category?.trim();
  const file = req.file;

  if (!title || !category) {
    await removeUploadedFile(file);
    throw Object.assign(new Error("Please provide title and category"), {
      statusCode: 400,
    });
  }

  const image = await createImage({ title, category, file });

  res.status(201).json({
    success: true,
    data: image,
  });
});

/**
 * @desc    Update gallery image details
 * @route   PUT /api/gallery/:id
 * @access  Private/Admin
 */
export const updateGalleryImage = asyncWrapper(async (req, res) => {
  const { id } = req.params;
  const title = req.body.title?.trim();
  const category = req.body.category?.trim();
  const file = req.file;

  if (req.body.title !== undefined && !title) {
    await removeUploadedFile(file);
    throw Object.assign(new Error("Title cannot be empty"), {
      statusCode: 400,
    });
  }

  if (req.body.category !== undefined && !category) {
    await removeUploadedFile(file);
    throw Object.assign(new Error("Category cannot be empty"), {
      statusCode: 400,
    });
  }

  if (req.body.title === undefined && req.body.category === undefined && !file) {
    throw Object.assign(new Error("Please provide at least one field to update"), {
      statusCode: 400,
    });
  }

  const image = await updateImage(id, { title, category, file });

  res.status(200).json({
    success: true,
    data: image,
  });
});

/**
 * @desc    Delete gallery image
 * @route   DELETE /api/gallery/:id
 * @access  Private/Admin
 */
export const deleteGalleryImage = asyncWrapper(async (req, res) => {
  const { id } = req.params;

  await deleteImage(id);

  res.status(200).json({
    success: true,
    message: "Image deleted successfully",
  });
});
