import { Router } from "express";
import {
  createFacultyItem,
  deleteFacultyItem,
  getFaculty,
  updateFacultyItem,
} from "../controllers/facultyController.js";
import { protect } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = Router();

router
  .route("/")
  .get(getFaculty)
  .post(protect, upload.single("image"), createFacultyItem);

router
  .route("/:id")
  .put(protect, upload.single("image"), updateFacultyItem)
  .delete(protect, deleteFacultyItem);

export default router;
