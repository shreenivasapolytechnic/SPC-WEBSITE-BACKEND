import { Router } from "express";
import {
  createNewsEventItem,
  deleteNewsEventItem,
  getLatestNews,
  getNewsEvents,
  updateNewsEventItem,
} from "../controllers/newsEventController.js";
import { protect } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = Router();

router.get("/latest", getLatestNews);

router
  .route("/")
  .get(getNewsEvents)
  .post(protect, upload.single("image"), createNewsEventItem);

router
  .route("/:id")
  .put(protect, upload.single("image"), updateNewsEventItem)
  .delete(protect, deleteNewsEventItem);

export default router;
