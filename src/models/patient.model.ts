import mongoose, { Document, Schema } from "mongoose";

export interface IPatient extends Document {
  name: string;
  age: number;
  phone: string;
  condition: string;
  doctorId?: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const patientSchema = new Schema<IPatient>(
  {
    name: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 0, max: 150 },
    phone: { type: String, required: true, trim: true },
    condition: { type: String, required: true, trim: true },
    doctorId: { type: Schema.Types.ObjectId, ref: "Doctor", required: false, default: null },
  },
  { timestamps: true }
);

patientSchema.index({ doctorId: 1, createdAt: -1 });
patientSchema.index({ condition: 1 });
patientSchema.index({ name: 1 });

export const Patient = mongoose.model<IPatient>("Patient", patientSchema);

