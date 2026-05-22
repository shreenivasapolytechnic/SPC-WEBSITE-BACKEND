import { asyncWrapper } from "../middleware/asyncWrapper.js";
import { removeUploadedFile } from "../services/fileService.js";
import {
  createStudentLifeItem,
  deleteStudentLifeItem,
  getAllStudentLifeItems,
  updateStudentLifeItem,
} from "../services/studentLifeService.js";

const validCategories = new Set([
  "clubs",
  "sports",
  "cultural",
  "hostel",
  "transport",
]);

const parseNumber = (value) => {
  if (value === undefined || value === "") return undefined;

  const number = Number(value);
  if (Number.isNaN(number)) {
    throw Object.assign(new Error("displayOrder must be a number"), {
      statusCode: 400,
    });
  }

  return number;
};

const parseAdditionalContent = (value) => {
  if (value === undefined || value === "") return undefined;
  if (typeof value !== "string") return value;

  try {
    return JSON.parse(value);
  } catch {
    throw Object.assign(new Error("additionalContent must be valid JSON"), {
      statusCode: 400,
    });
  }
};

const normalizeTransportContent = (content) => {
  const routes = Array.isArray(content?.routes) ? content.routes : [];

  return {
    routes: routes
      .map((route) => ({
        busNumber: route.busNumber?.toString().trim(),
        routeName: route.routeName?.toString().trim(),
        stops: Array.isArray(route.stops)
          ? route.stops.map((stop) => stop?.toString().trim()).filter(Boolean)
          : [],
      }))
      .filter((route) => route.busNumber && route.routeName),
  };
};

const buildPayload = (body) => ({
  title: body.title?.trim(),
  description: body.description?.trim(),
  category: body.category?.trim(),
  imageUrl: body.imageUrl?.trim(),
  additionalContent: parseAdditionalContent(body.additionalContent),
  displayOrder: parseNumber(body.displayOrder),
});

const ensureValidCategory = async (category, file) => {
  if (!validCategories.has(category)) {
    await removeUploadedFile(file);
    throw Object.assign(
      new Error("Category must be clubs, sports, cultural, hostel, or transport"),
      { statusCode: 400 }
    );
  }
};

const ensureTransportRules = async (payload, file) => {
  if (payload.category !== "transport") {
    payload.additionalContent = null;
    return;
  }

  if (file) {
    await removeUploadedFile(file);
    throw Object.assign(new Error("Transport records do not support image uploads"), {
      statusCode: 400,
    });
  }

  payload.imageUrl = "";
  payload.publicId = null;
  payload.additionalContent = normalizeTransportContent(payload.additionalContent);
};

const ensureRequired = async (payload, file) => {
  if (!payload.title || !payload.description || !payload.category) {
    await removeUploadedFile(file);
    throw Object.assign(
      new Error("Please provide title, description, and category"),
      { statusCode: 400 }
    );
  }

  await ensureValidCategory(payload.category, file);
  await ensureTransportRules(payload, file);
};

const ensureUpdatable = async (req) => {
  const fields = [
    "title",
    "description",
    "category",
    "imageUrl",
    "additionalContent",
    "displayOrder",
  ];
  const hasField = fields.some((field) => req.body[field] !== undefined);

  if (!hasField && !req.file) {
    throw Object.assign(new Error("Please provide at least one field to update"), {
      statusCode: 400,
    });
  }

  const emptyField = ["title", "description", "category"].find(
    (field) => req.body[field] !== undefined && !req.body[field]?.trim()
  );

  if (emptyField) {
    await removeUploadedFile(req.file);
    throw Object.assign(new Error(`${emptyField} cannot be empty`), {
      statusCode: 400,
    });
  }
};

export const getStudentLifeItems = asyncWrapper(async (req, res) => {
  const category = req.query.category?.trim();

  if (category) {
    await ensureValidCategory(category);
  }

  const items = await getAllStudentLifeItems({ category });
  res.status(200).json({ success: true, count: items.length, data: items });
});

export const createStudentLifeRecord = asyncWrapper(async (req, res) => {
  const payload = buildPayload(req.body);
  await ensureRequired(payload, req.file);

  const item = await createStudentLifeItem({ ...payload, file: req.file });
  res.status(201).json({ success: true, data: item });
});

export const updateStudentLifeRecord = asyncWrapper(async (req, res) => {
  await ensureUpdatable(req);
  const payload = buildPayload(req.body);

  if (payload.category !== undefined) {
    await ensureValidCategory(payload.category, req.file);
    await ensureTransportRules(payload, req.file);
  }

  const item = await updateStudentLifeItem(req.params.id, {
    ...payload,
    file: req.file,
  });

  res.status(200).json({ success: true, data: item });
});

export const deleteStudentLifeRecord = asyncWrapper(async (req, res) => {
  await deleteStudentLifeItem(req.params.id);
  res
    .status(200)
    .json({ success: true, message: "Student life item deleted successfully" });
});
