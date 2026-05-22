import mongoose from "mongoose";

const connectionState = {
  status: "disconnected",
  lastError: null,
  connectedAt: null,
};

const getMongoStateLabel = () => {
  const states = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };

  return states[mongoose.connection.readyState] || "unknown";
};

mongoose.connection.on("connected", () => {
  connectionState.status = "connected";
  connectionState.connectedAt = new Date().toISOString();
  connectionState.lastError = null;
  console.log("MongoDB connection established");
});

mongoose.connection.on("disconnected", () => {
  connectionState.status = "disconnected";
  console.warn("MongoDB connection disconnected");
});

mongoose.connection.on("error", (error) => {
  connectionState.status = "error";
  connectionState.lastError = error.message;
  console.error(`MongoDB connection error: ${error.message}`);
});

export const getDbHealth = () => ({
  status: connectionState.status,
  mongooseState: getMongoStateLabel(),
  connectedAt: connectionState.connectedAt,
  lastError: connectionState.lastError,
});

export const connectDB = async ({
  retries = Number(process.env.MONGO_CONNECT_RETRIES || 2),
  retryDelayMs = Number(process.env.MONGO_CONNECT_RETRY_DELAY_MS || 3000),
} = {}) => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw Object.assign(
      new Error("MONGO_URI is not defined in environment variables"),
      { statusCode: 500 }
    );
  }

  let lastError;

  for (let attempt = 1; attempt <= retries + 1; attempt += 1) {
    try {
      connectionState.status = "connecting";
      console.log(`Connecting to MongoDB Atlas (${attempt}/${retries + 1})...`);

      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: Number(
          process.env.MONGO_SERVER_SELECTION_TIMEOUT_MS || 8000
        ),
      });

      return mongoose.connection;
    } catch (error) {
      lastError = error;
      connectionState.status = "error";
      connectionState.lastError = error.message;
      console.error(`MongoDB connection attempt failed: ${error.message}`);

      if (attempt <= retries) {
        await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
      }
    }
  }

  throw lastError;
};

export default connectDB;
