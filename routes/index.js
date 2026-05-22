import { Router } from "express";
import { getDbHealth } from "../config/db.js";
import authRoutes from "./authRoutes.js";
import facultyRoutes from "./facultyRoutes.js";
import galleryRoutes from "./galleryRoutes.js";
import newsEventRoutes from "./newsEventRoutes.js";
import noticeRoutes from "./noticeRoutes.js";
import placementRoutes from "./placementRoutes.js";
import studentLifeRoutes from "./studentLifeRoutes.js";

const router = Router();

router.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    service: "shreenivasa-polytechnic-api",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    database: getDbHealth(),
  });
});

router.use("/auth", authRoutes);
router.use("/faculty", facultyRoutes);
router.use("/gallery", galleryRoutes);
router.use("/news-events", newsEventRoutes);
router.use("/notices", noticeRoutes);
router.use("/placements", placementRoutes);
router.use("/student-life", studentLifeRoutes);

export default router;
