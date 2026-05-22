import { asyncWrapper } from "../middleware/asyncWrapper.js";
import { removeUploadedFile } from "../services/fileService.js";
import {
  createNotice,
  deleteNotice,
  getAllNotices,
  updateNotice,
} from "../services/noticeService.js";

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
    throw Object.assign(new Error("publishedAt must be a valid date"), {
      statusCode: 400,
    });
  }

  return date;
};

const buildPayload = (body) => ({
  title: body.title?.trim(),
  description: body.description?.trim(),
  imageUrl: body.imageUrl?.trim(),
  pdfLink: body.pdfLink?.trim(),
  isPinned: parseBoolean(body.isPinned),
  publishedAt: parseDate(body.publishedAt),
});

const ensureRequired = async (payload, file) => {
  if (!payload.title || !payload.description) {
    await removeUploadedFile(file);
    throw Object.assign(new Error("Please provide title and description"), {
      statusCode: 400,
    });
  }
};

const ensureUpdatable = async (req) => {
  const fields = ["title", "description", "imageUrl", "pdfLink", "isPinned", "publishedAt"];
  const hasField = fields.some((field) => req.body[field] !== undefined);

  if (!hasField && !req.file) {
    throw Object.assign(new Error("Please provide at least one field to update"), {
      statusCode: 400,
    });
  }

  const emptyField = ["title", "description"].find(
    (field) => req.body[field] !== undefined && !req.body[field]?.trim()
  );

  if (emptyField) {
    await removeUploadedFile(req.file);
    throw Object.assign(new Error(`${emptyField} cannot be empty`), {
      statusCode: 400,
    });
  }
};

export const getNotices = asyncWrapper(async (req, res) => {
  const notices = await getAllNotices();
  res.status(200).json({ success: true, count: notices.length, data: notices });
});

export const createNoticeItem = asyncWrapper(async (req, res) => {
  const payload = buildPayload(req.body);
  await ensureRequired(payload, req.file);

  const notice = await createNotice({ ...payload, file: req.file });
  res.status(201).json({ success: true, data: notice });
});

export const updateNoticeItem = asyncWrapper(async (req, res) => {
  await ensureUpdatable(req);
  const notice = await updateNotice(req.params.id, {
    ...buildPayload(req.body),
    file: req.file,
  });

  res.status(200).json({ success: true, data: notice });
});

export const deleteNoticeItem = asyncWrapper(async (req, res) => {
  await deleteNotice(req.params.id);
  res.status(200).json({ success: true, message: "Notice deleted successfully" });
});
