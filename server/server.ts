import dotenv from "dotenv";
dotenv.config();

import { createApp } from "./app";
import { connectDB } from "./app/config/db";

const startServer = async () => {
  await connectDB();
  const app = await createApp();

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}/graphql`);
  });
};

startServer();
