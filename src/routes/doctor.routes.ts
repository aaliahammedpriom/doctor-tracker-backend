import { Router } from "express";
import {
  addPatientToDoctor,
  createDoctor,
  deletePatientFromDoctor,
  getDoctorById,
  getDoctorPatients,
  getDoctors,
} from "../controllers/doctor.controller";
import { protect } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import { createDoctorSchema } from "../validators/doctor.validator";
import { createPatientSchema } from "../validators/patient.validator";

const router = Router();

router.use(protect);

router.get("/", getDoctors);
router.post("/", validate(createDoctorSchema), createDoctor);
router.get("/:id", getDoctorById);
router.get("/:id/patients", getDoctorPatients);
router.post("/:id/patients", validate(createPatientSchema), addPatientToDoctor);
router.delete("/:id/patients/:patientId", deletePatientFromDoctor);

export default router;

