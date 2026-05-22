import { Router } from "express";
import {
  createStudentLifeRecord,
  deleteStudentLifeRecord,
  getStudentLifeItems,
  updateStudentLifeRecord,
} from "../controllers/studentLifeController.js";
import { protect } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = Router();

router
  .route("/")
  .get(getStudentLifeItems)
  .post(protect, upload.single("image"), createStudentLifeRecord);

router
  .route("/:id")
  .put(protect, upload.single("image"), updateStudentLifeRecord)
  .delete(protect, deleteStudentLifeRecord);

export default router;
