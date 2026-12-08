import app from "./app";
import { connectDB } from "./config/db";
import { env } from "./config/env";
import { seedAdmin } from "./utils/seed";

const startServer = async () => {
  try {
    await connectDB();
    await seedAdmin();
    app.listen(env.PORT, () => {
      console.log(`Server running on port ${env.PORT} (${env.NODE_ENV})`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
};

startServer();

