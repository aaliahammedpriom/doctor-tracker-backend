import { Request, Response } from "express";
import mongoose from "mongoose";
import { Doctor } from "../models/doctor.model";
import { Patient } from "../models/patient.model";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";

export const getDoctors = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const search = (req.query.search as string)?.trim();
  const specialization = (req.query.specialization as string)?.trim();
  const from = req.query.from as string | undefined;
  const to = req.query.to as string | undefined;

  const filter: Record<string, unknown> = {};

  if (search) {
    const regex = new RegExp(search, "i");
    filter.$or = [{ name: regex }, { specialization: regex }, { hospital: regex }];
  }

  if (specialization) {
    filter.specialization = new RegExp(`^${specialization}$`, "i");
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

  const [doctors, total] = await Promise.all([
    Doctor.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Doctor.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: {
      doctors,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    },
  });
});

export const createDoctor = asyncHandler(async (req: Request, res: Response) => {
  const doctor = await Doctor.create(req.body);
  res.status(201).json({ success: true, data: doctor });
});

export const getDoctorById = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid doctor ID");
  }

  const doctor = await Doctor.findById(id).lean();
  if (!doctor) {
    throw new ApiError(404, "Doctor not found");
  }

  res.json({ success: true, data: doctor });
});

export const getDoctorPatients = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid doctor ID");
  }

  const doctor = await Doctor.findById(id).lean();
  if (!doctor) {
    throw new ApiError(404, "Doctor not found");
  }

  const patients = await Patient.find({ doctorId: id }).sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: { doctor, patients } });
});

export const addPatientToDoctor = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid doctor ID");
  }

  const doctor = await Doctor.findById(id).lean();
  if (!doctor) {
    throw new ApiError(404, "Doctor not found");
  }

  const existing = await Patient.findOne({
    doctorId: id,
    phone: req.body.phone,
    condition: new RegExp(`^${req.body.condition.trim()}$`, "i"),
  }).lean();

  if (existing) {
    throw new ApiError(409, "This patient is already assigned to this doctor for the same condition");
  }

  const patient = await Patient.create({ ...req.body, doctorId: id });
  res.status(201).json({ success: true, data: patient });
});

export const deletePatientFromDoctor = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const patientId = String(req.params.patientId);
  if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(patientId)) {
    throw new ApiError(400, "Invalid doctor or patient ID");
  }

  const unlinked = await Patient.findOneAndUpdate(
    { _id: patientId, doctorId: id },
    { $set: { doctorId: null } },
    { new: true }
  );
  if (!unlinked) {
    throw new ApiError(404, "Patient not found for this doctor");
  }

  res.json({ success: true, data: { message: "Patient unlinked from doctor" } });
});
