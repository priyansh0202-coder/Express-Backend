import { Router } from "express";
import * as dealController from "./deal.controller.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import { cacheMiddleware } from "../../config/cache.js";
import {
  createDealSchema,
  updateDealSchema,
  getDealSchema,
  listDealsSchema,
} from "./deal.validation.js";

const router = Router();

router.use(authenticate);

router.get(
  "/recommended",
  authorize("INVESTOR"),
  dealController.getRecommendedDeals
);

router.get(
  "/",
  validate(listDealsSchema),
  cacheMiddleware("deals:list", 120),
  dealController.listDeals
);

router.get(
  "/:id",
  validate(getDealSchema),
  cacheMiddleware("deals:detail", 300),
  dealController.getDealById
);

router.post(
  "/",
  authorize("CORPORATE", "ADMIN"),
  validate(createDealSchema),
  dealController.createDeal
);

router.put(
  "/:id",
  authorize("CORPORATE", "ADMIN"),
  validate(updateDealSchema),
  dealController.updateDeal
);

router.delete(
  "/:id",
  authorize("CORPORATE", "ADMIN"),
  validate(getDealSchema),
  dealController.deleteDeal
);

export default router;
