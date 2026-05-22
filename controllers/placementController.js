import { asyncWrapper } from "../middleware/asyncWrapper.js";
import {
  createPlacement,
  deletePlacement,
  getAllPlacements,
  getPlacementByAcademicYear,
  updatePlacement,
} from "../services/placementService.js";

const academicYearPattern = /^\d{4}-\d{4}$/;

const parseNumber = (value, fieldName) => {
  const number = Number(value);

  if (!Number.isFinite(number) || number < 0) {
    throw Object.assign(new Error(`${fieldName} must be a non-negative number`), {
      statusCode: 400,
    });
  }

  return number;
};

const parseRecords = (records) => {
  if (records === undefined) return [];
  if (!Array.isArray(records)) {
    throw Object.assign(new Error("records must be an array"), { statusCode: 400 });
  }

  return records.map((record, index) => {
    const branch = record.branch?.trim();

    if (!branch) {
      throw Object.assign(new Error(`records[${index}].branch is required`), {
        statusCode: 400,
      });
    }

    const companies = Array.isArray(record.companies) ? record.companies : [];

    return {
      branch,
      studentStrength: parseNumber(
        record.studentStrength,
        `records[${index}].studentStrength`
      ),
      companies: companies
        .filter((company) => company.company?.trim())
        .map((company, companyIndex) => ({
          company: company.company.trim(),
          count: parseNumber(
            company.count,
            `records[${index}].companies[${companyIndex}].count`
          ),
        })),
      placedQty: parseNumber(record.placedQty, `records[${index}].placedQty`),
      displayOrder:
        record.displayOrder === undefined || record.displayOrder === ""
          ? index + 1
          : Number(record.displayOrder),
    };
  });
};

const buildPayload = (body) => {
  const academicYear = body.academicYear?.trim();

  if (!academicYear || !academicYearPattern.test(academicYear)) {
    throw Object.assign(new Error("academicYear must use YYYY-YYYY format"), {
      statusCode: 400,
    });
  }

  return {
    academicYear,
    records: parseRecords(body.records),
  };
};

export const getPlacements = asyncWrapper(async (req, res) => {
  const placements = await getAllPlacements();
  res
    .status(200)
    .json({ success: true, count: placements.length, data: placements });
});

export const getPlacement = asyncWrapper(async (req, res) => {
  const placement = await getPlacementByAcademicYear(req.params.academicYear);
  res.status(200).json({ success: true, data: placement });
});

export const createPlacementItem = asyncWrapper(async (req, res) => {
  const placement = await createPlacement(buildPayload(req.body));
  res.status(201).json({ success: true, data: placement });
});

export const updatePlacementItem = asyncWrapper(async (req, res) => {
  const placement = await updatePlacement(req.params.academicYear, buildPayload(req.body));
  res.status(200).json({ success: true, data: placement });
});

export const deletePlacementItem = asyncWrapper(async (req, res) => {
  await deletePlacement(req.params.academicYear);
  res
    .status(200)
    .json({ success: true, message: "Placement year deleted successfully" });
});
