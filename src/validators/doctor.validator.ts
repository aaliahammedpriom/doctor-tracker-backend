import { z } from "zod";

export const createDoctorSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").trim(),
  specialization: z.string().min(2, "Specialization is required").trim(),
  hospital: z.string().min(2, "Hospital name is required").trim(),
  phone: z.string().min(6, "Valid phone number is required").trim(),
  email: z.string().email("Valid email is required").trim().toLowerCase(),
});

