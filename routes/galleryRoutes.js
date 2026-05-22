import { Router } from "express";
import {
  getGallery,
  uploadGalleryImage,
  updateGalleryImage,
  deleteGalleryImage,
} from "../controllers/galleryController.js";
import { protect } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = Router();

router
  .route("/")
  .get(getGallery)
  .post(protect, upload.single("image"), uploadGalleryImage);

router
  .route("/:id")
  .put(protect, upload.single("image"), updateGalleryImage)
  .delete(protect, deleteGalleryImage);

export default router;
