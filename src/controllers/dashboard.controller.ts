import { Request, Response } from "express";
import { Doctor } from "../models/doctor.model";
import { Patient } from "../models/patient.model";
import { asyncHandler } from "../utils/asyncHandler";

export const getDashboardStats = asyncHandler(async (_req: Request, res: Response) => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  thirtyDaysAgo.setHours(0, 0, 0, 0);

  const [totalDoctors, totalPatients, patientsPerDoctor, dailyPatients] = await Promise.all([
    Doctor.countDocuments(),
    Patient.countDocuments(),
    Doctor.aggregate([
      {
        $lookup: {
          from: "patients",
          localField: "_id",
          foreignField: "doctorId",
          as: "patients",
        },
      },
      {
        $project: {
          _id: 0,
          doctorId: "$_id",
          doctorName: "$name",
          count: { $size: "$patients" },
        },
      },
      { $sort: { count: -1, doctorName: 1 } },
      { $limit: 10 },
    ]),
    Patient.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, date: "$_id", count: 1 } },
    ]),
  ]);

  res.json({
    success: true,
    data: {
      totalDoctors,
      totalPatients,
      patientsPerDoctor,
      dailyPatients,
    },
  });
});

