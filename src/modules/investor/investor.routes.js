import { Router } from "express";
import * as investorController from "./investor.controller.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import { upsertPreferencesSchema } from "./investor.validation.js";

const router = Router();

router.use(authenticate, authorize("INVESTOR"));

router.post("/preferences", validate(upsertPreferencesSchema), investorController.upsertPreferences);
router.get("/preferences", investorController.getPreferences);
router.get("/investments", investorController.getInvestmentHistory);

export default router;
