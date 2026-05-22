import { asyncWrapper } from "../middleware/asyncWrapper.js";
import { removeUploadedFile } from "../services/fileService.js";
import {
  createFaculty,
  deleteFaculty,
  getAllFaculty,
  updateFaculty,
} from "../services/facultyService.js";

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

const buildPayload = (body) => ({
  name: body.name?.trim(),
  designation: body.designation?.trim(),
  department: body.department?.trim(),
  qualification: body.qualification?.trim(),
  experience: body.experience?.trim(),
  email: body.email?.trim(),
  phone: body.phone?.trim(),
  imageUrl: body.imageUrl?.trim(),
  displayOrder: parseNumber(body.displayOrder),
});

const ensureRequired = async (payload, file) => {
  if (!payload.name || !payload.designation || !payload.department) {
    await removeUploadedFile(file);
    throw Object.assign(
      new Error("Please provide name, designation, and department"),
      { statusCode: 400 }
    );
  }
};

const ensureUpdatable = async (req) => {
  const fields = [
    "name",
    "designation",
    "department",
    "qualification",
    "experience",
    "email",
    "phone",
    "imageUrl",
    "displayOrder",
  ];
  const hasField = fields.some((field) => req.body[field] !== undefined);

  if (!hasField && !req.file) {
    throw Object.assign(new Error("Please provide at least one field to update"), {
      statusCode: 400,
    });
  }

  const emptyField = ["name", "designation", "department"].find(
    (field) => req.body[field] !== undefined && !req.body[field]?.trim()
  );

  if (emptyField) {
    await removeUploadedFile(req.file);
    throw Object.assign(new Error(`${emptyField} cannot be empty`), {
      statusCode: 400,
    });
  }
};

export const getFaculty = asyncWrapper(async (req, res) => {
  const faculty = await getAllFaculty();
  res.status(200).json({ success: true, count: faculty.length, data: faculty });
});

export const createFacultyItem = asyncWrapper(async (req, res) => {
  const payload = buildPayload(req.body);
  await ensureRequired(payload, req.file);

  const faculty = await createFaculty({ ...payload, file: req.file });
  res.status(201).json({ success: true, data: faculty });
});

export const updateFacultyItem = asyncWrapper(async (req, res) => {
  await ensureUpdatable(req);
  const faculty = await updateFaculty(req.params.id, {
    ...buildPayload(req.body),
    file: req.file,
  });

  res.status(200).json({ success: true, data: faculty });
});

export const deleteFacultyItem = asyncWrapper(async (req, res) => {
  await deleteFaculty(req.params.id);
  res
    .status(200)
    .json({ success: true, message: "Faculty member deleted successfully" });
});
