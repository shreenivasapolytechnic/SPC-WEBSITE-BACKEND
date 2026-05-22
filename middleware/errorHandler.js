import { removeUploadedFile } from "../services/fileService.js";

export const errorHandler = async (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  await removeUploadedFile(req.file);
  console.error(err);

  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  if (err.name === "MulterError") {
    statusCode = 400;
    message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Image size must be 5 MB or smaller"
        : err.message;
  }

  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource id";
  }

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((fieldError) => fieldError.message)
      .join(", ");
  }

  if (err.code === 11000) {
    statusCode = 409;
    message = "A record with that value already exists";
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === "production" ? {} : { stack: err.stack }),
  });
};
