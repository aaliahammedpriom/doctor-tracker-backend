import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { connectDB } from "../config/db";
import { env } from "../config/env";
import { User } from "../models/user.model";

export const seedAdmin = async (): Promise<void> => {
  const existing = await User.findOne({ email: env.ADMIN_EMAIL });
  if (!existing) {
    const passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 10);
    await User.create({ email: env.ADMIN_EMAIL, passwordHash });
    console.log(`Admin user created: ${env.ADMIN_EMAIL}`);
  } else {
    console.log(`Admin user already exists: ${env.ADMIN_EMAIL}`);
  }
};

if (require.main === module) {
  connectDB()
    .then(seedAdmin)
    .then(() => mongoose.disconnect())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("Seed failed:", err);
      process.exit(1);
    });
}

