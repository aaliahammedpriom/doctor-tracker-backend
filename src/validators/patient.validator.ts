import { z } from "zod";

export const createPatientSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").trim(),
  age: z.coerce.number().int().min(0, "Age must be 0 or greater").max(150, "Invalid age"),
  phone: z.string().min(6, "Valid phone number is required").trim(),
  condition: z.string().min(2, "Condition is required").trim(),
});

export const updatePatientSchema = createPatientSchema.partial();

