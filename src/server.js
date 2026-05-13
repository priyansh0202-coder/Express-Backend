import app from "./app.js";
import env from "./config/env.js";
import prisma from "./config/prisma.js";
import { autoUpdateDealStatuses } from "./modules/deal/deal.service.js";

const PORT = env.PORT;

const startServer = async () => {
  try {
    await prisma.$connect();
    console.log("✅ Database connected successfully.");

    app.listen(PORT, () => {
      console.log(` Server running on http://localhost:${PORT}`);
      console.log(` Environment: ${env.NODE_ENV}`);
      console.log(`  Health check: http://localhost:${PORT}/api/health`);
    });

    setInterval(async () => {
      try {
        await autoUpdateDealStatuses();
        console.log("🔄 Deal statuses auto-updated.");
      } catch (error) {
        console.error(" Auto-update deal statuses failed:", error.message);
      }
    }, 5 * 60 * 1000);

  } catch (error) {
    console.error(" Failed to start server:", error.message);
    process.exit(1);
  }
};

const gracefulShutdown = async (signal) => {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  await prisma.$disconnect();
  console.log(" Database disconnected.");
  process.exit(0);
};

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

process.on("unhandledRejection", (err) => {
  console.error(" Unhandled Rejection:", err);
  process.exit(1);
});

startServer();
