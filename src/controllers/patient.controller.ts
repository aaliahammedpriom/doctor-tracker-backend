import { Request, Response } from "express";
import mongoose from "mongoose";
import { Doctor } from "../models/doctor.model";
import { Patient } from "../models/patient.model";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";

export const createPatient = asyncHandler(async (req: Request, res: Response) => {
  const { name, age, phone, condition, doctorId } = req.body;
  const normalizedDoctorId = doctorId || null;

  const existing = await Patient.findOne({
    name: new RegExp(`^${name.trim()}$`, "i"),
    age,
    phone: phone.trim(),
    condition: new RegExp(`^${condition.trim()}$`, "i"),
    doctorId: normalizedDoctorId,
  }).lean();

  if (existing) {
    throw new ApiError(
      409,
      normalizedDoctorId
        ? "This patient is already assigned to this doctor for the same condition"
        : "This unassigned patient with the same condition already exists"
    );
  }

  const patient = await Patient.create({
    name,
    age,
    phone,
    condition,
    doctorId: normalizedDoctorId,
  });
  res.status(201).json({ success: true, data: patient });
});

export const getPatients = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const search = (req.query.search as string)?.trim();
  const condition = (req.query.condition as string)?.trim();
  const from = req.query.from as string | undefined;
  const to = req.query.to as string | undefined;

  const filter: Record<string, unknown> = {};

  if (search) {
    const regex = new RegExp(search, "i");
    const matchingDoctors = await Doctor.find({ name: regex }).select("_id").lean();
    const doctorIds = matchingDoctors.map((d) => d._id);
    filter.$or = [
      { name: regex },
      { phone: regex },
      { condition: regex },
      ...(doctorIds.length > 0 ? [{ doctorId: { $in: doctorIds } }] : []),
    ];
  }

  if (condition) {
    filter.condition = new RegExp(`^${condition}$`, "i");
  }

  if (from || to) {
    const dateFilter: Record<string, Date> = {};
    if (from) dateFilter.$gte = new Date(from);
    if (to) {
      const toDate = new Date(to);
      toDate.setHours(23, 59, 59, 999);
      dateFilter.$lte = toDate;
    }
    filter.createdAt = dateFilter;
  }

  const [patients, total] = await Promise.all([
    Patient.find(filter)
      .populate("doctorId", "name specialization hospital")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Patient.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: {
      patients,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    },
  });
});

export const getPatientById = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid patient ID");
  }

  const patient = await Patient.findById(id)
    .populate("doctorId", "name specialization hospital phone email")
    .lean();

  if (!patient) {
    throw new ApiError(404, "Patient not found");
  }

  const relatedVisits = await Patient.find({ phone: patient.phone })
    .populate("doctorId", "name specialization hospital phone email")
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, data: { patient, relatedVisits } });
});

export const updatePatient = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid patient ID");
  }

  const patient = await Patient.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  })
    .populate("doctorId", "name specialization hospital")
    .lean();

  if (!patient) {
    throw new ApiError(404, "Patient not found");
  }

  res.json({ success: true, data: patient });
});

export const deletePatient = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid patient ID");
  }

  const deleted = await Patient.findByIdAndDelete(id);
  if (!deleted) {
    throw new ApiError(404, "Patient not found");
  }

  res.json({ success: true, data: { message: "Patient deleted successfully" } });
});
