import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";

import connectDB from "./config/db.js";
import { errorHandler } from "./middleware/errorHandler.js";
import routes from "./routes/index.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.disable("x-powered-by");
app.use(cors({ origin: "*" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

// Keep serving legacy local uploads for older gallery records.
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api", routes);
app.use(errorHandler);

const startServer = async () => {
  app.listen(PORT, () => {
    console.log(`API server running on http://localhost:${PORT}`);
    console.log(`Health check available at http://localhost:${PORT}/api/health`);
  });

  connectDB().catch((error) => {
    console.error(
      `MongoDB unavailable: ${error.message}. API remains online for health checks and non-DB diagnostics.`
    );
  });
};

startServer();
