import { Request, Response } from "express";
import cloudinary from "../config/cloudinary";
import { env } from "../config/env";
import { asyncHandler } from "../utils/asyncHandler";

export const getUploadSignature = asyncHandler(async (_req: Request, res: Response) => {
  const timestamp = Math.round(Date.now() / 1000);
  const folder = "doctor-tracker";
  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder },
    env.CLOUDINARY_API_SECRET
  );

  res.json({
    success: true,
    data: {
      signature,
      timestamp,
      folder,
      cloudName: env.CLOUDINARY_CLOUD_NAME,
      apiKey: env.CLOUDINARY_API_KEY,
    },
  });
});

