import { Router } from "express";
import {
  createNoticeItem,
  deleteNoticeItem,
  getNotices,
  updateNoticeItem,
} from "../controllers/noticeController.js";
import { protect } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = Router();

router
  .route("/")
  .get(getNotices)
  .post(protect, upload.single("image"), createNoticeItem);

router
  .route("/:id")
  .put(protect, upload.single("image"), updateNoticeItem)
  .delete(protect, deleteNoticeItem);

export default router;
