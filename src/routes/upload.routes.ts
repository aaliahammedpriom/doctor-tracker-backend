import { Router } from "express";
import { getUploadSignature } from "../controllers/upload.controller";
import { protect } from "../middleware/auth.middleware";

const router = Router();

router.get("/signature", protect, getUploadSignature);

export default router;

