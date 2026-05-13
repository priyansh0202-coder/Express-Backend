import { Router } from "express";
import * as analyticsController from "./analytics.controller.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import { cacheMiddleware } from "../../config/cache.js";

const router = Router();

router.use(authenticate);

router.get(
  "/deals/:dealId",
  authorize("CORPORATE", "ADMIN"),
  analyticsController.getDealAnalytics
);

router.get(
  "/overview",
  authorize("CORPORATE", "ADMIN"),
  cacheMiddleware("analytics:overview", 600),
  analyticsController.getOverviewAnalytics
);

router.get(
  "/trends",
  authorize("CORPORATE", "ADMIN"),
  cacheMiddleware("analytics:trends", 600),
  analyticsController.getTrends
);

export default router;
