import { Router } from "express";
import { createPatient, deletePatient, getPatientById, getPatients, updatePatient } from "../controllers/patient.controller";
import { protect } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate.middleware";
import { createPatientSchema, updatePatientSchema } from "../validators/patient.validator";

const router = Router();

router.use(protect);

router.get("/", getPatients);
router.post("/", validate(createPatientSchema), createPatient);
router.get("/:id", getPatientById);
router.patch("/:id", validate(updatePatientSchema), updatePatient);
router.delete("/:id", deletePatient);

export default router;

