import { Router } from "express";
import * as investmentController from "./investment.controller.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { authorize } from "../../middlewares/role.middleware.js";
import {
  expressInterestSchema,
  investSchema,
  dealIdParamSchema,
} from "./investment.validation.js";

const router = Router();

router.use(authenticate);

router.post(
  "/:dealId/interest",
  authorize("INVESTOR"),
  validate(expressInterestSchema),
  investmentController.expressInterest
);

router.post(
  "/:dealId/invest",
  authorize("INVESTOR"),
  validate(investSchema),
  investmentController.invest
);

router.get(
  "/:dealId/investors",
  authorize("CORPORATE", "ADMIN"),
  validate(dealIdParamSchema),
  investmentController.getDealInvestors
);

export default router;
