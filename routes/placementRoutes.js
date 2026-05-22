import { Router } from "express";
import {
  createPlacementItem,
  deletePlacementItem,
  getPlacement,
  getPlacements,
  updatePlacementItem,
} from "../controllers/placementController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router
  .route("/")
  .get(getPlacements)
  .post(protect, createPlacementItem);

router
  .route("/:academicYear")
  .get(getPlacement)
  .put(protect, updatePlacementItem)
  .delete(protect, deletePlacementItem);

export default router;
