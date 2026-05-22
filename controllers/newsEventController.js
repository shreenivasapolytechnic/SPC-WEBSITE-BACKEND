import { asyncWrapper } from "../middleware/asyncWrapper.js";
import { removeUploadedFile } from "../services/fileService.js";
import {
  createNewsEvent,
  deleteNewsEvent,
  getAllNewsEvents,
  getLatestNewsEvents,
  updateNewsEvent,
} from "../services/newsEventService.js";

const validCategories = new Set(["news", "event"]);

const parseBoolean = (value) => {
  if (value === undefined) return undefined;
  if (typeof value === "boolean") return value;
  return value === "true";
};

const parseDate = (value) => {
  if (value === undefined) return undefined;
  if (!value) return null;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw Object.assign(new Error("eventDate must be a valid date"), {
      statusCode: 400,
    });
  }

  return date;
};

const buildPayload = (body) => ({
  title: body.title?.trim(),
  description: body.description?.trim(),
  category: body.category?.trim(),
  imageUrl: body.imageUrl?.trim(),
  pdfLink: body.pdfLink?.trim(),
  isPinned: parseBoolean(body.isPinned),
  eventDate: parseDate(body.eventDate),
});

const validateCreatePayload = async (payload, file) => {
  if (!payload.title || !payload.description || !payload.category) {
    await removeUploadedFile(file);
    throw Object.assign(
      new Error("Please provide title, description, and category"),
      { statusCode: 400 }
    );
  }

  if (!validCategories.has(payload.category)) {
    await removeUploadedFile(file);
    throw Object.assign(new Error("Category must be either news or event"), {
      statusCode: 400,
    });
  }
};

const validateUpdatePayload = async (req) => {
  const providedFields = [
    "title",
    "description",
    "category",
    "imageUrl",
    "pdfLink",
    "isPinned",
    "eventDate",
  ].filter((field) => req.body[field] !== undefined);

  if (providedFields.length === 0 && !req.file) {
    throw Object.assign(new Error("Please provide at least one field to update"), {
      statusCode: 400,
    });
  }

  const trimmedTextFields = ["title", "description", "category"];
  const emptyField = trimmedTextFields.find(
    (field) => req.body[field] !== undefined && !req.body[field]?.trim()
  );

  if (emptyField) {
    await removeUploadedFile(req.file);
    throw Object.assign(new Error(`${emptyField} cannot be empty`), {
      statusCode: 400,
    });
  }
};

export const getNewsEvents = asyncWrapper(async (req, res) => {
  const items = await getAllNewsEvents();
  res.status(200).json({
    success: true,
    count: items.length,
    data: items,
  });
});

export const getLatestNews = asyncWrapper(async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 6, 20);
  const items = await getLatestNewsEvents(limit);

  res.status(200).json({
    success: true,
    count: items.length,
    data: items,
  });
});

export const createNewsEventItem = asyncWrapper(async (req, res) => {
  const payload = buildPayload(req.body);
  await validateCreatePayload(payload, req.file);

  const item = await createNewsEvent({ ...payload, file: req.file });

  res.status(201).json({
    success: true,
    data: item,
  });
});

export const updateNewsEventItem = asyncWrapper(async (req, res) => {
  await validateUpdatePayload(req);
  const payload = buildPayload(req.body);

  if (payload.category !== undefined && !validCategories.has(payload.category)) {
    await removeUploadedFile(req.file);
    throw Object.assign(new Error("Category must be either news or event"), {
      statusCode: 400,
    });
  }

  const item = await updateNewsEvent(req.params.id, { ...payload, file: req.file });

  res.status(200).json({
    success: true,
    data: item,
  });
});

export const deleteNewsEventItem = asyncWrapper(async (req, res) => {
  await deleteNewsEvent(req.params.id);

  res.status(200).json({
    success: true,
    message: "News/event item deleted successfully",
  });
});
