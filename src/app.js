import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { generalLimiter } from "./middlewares/rateLimiter.middleware.js";
import { errorHandler } from "./middlewares/errorHandler.middleware.js";

import authRoutes from "./modules/auth/auth.routes.js";
import dealRoutes from "./modules/deal/deal.routes.js";
import investorRoutes from "./modules/investor/investor.routes.js";
import investmentRoutes from "./modules/investment/investment.routes.js";
import analyticsRoutes from "./modules/analytics/analytics.routes.js";

const app = express();

app.use(helmet());
app.use(cors({ origin: "*", credentials: true }));
app.use(morgan("dev"));
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(generalLimiter);

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "DealFlow API is running",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/deals", dealRoutes);
app.use("/api/investor", investorRoutes);
app.use("/api/deals", investmentRoutes);
app.use("/api/analytics", analyticsRoutes);

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    statusCode: 404,
    message: "Route not found.",
  });
});

app.use(errorHandler);

export default app;
