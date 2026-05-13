import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import * as investmentService from "./investment.service.js";

const expressInterest = asyncHandler(async (req, res) => {
  const interest = await investmentService.expressInterest(
    req.user.id,
    parseInt(req.params.dealId),
    req.body.amount
  );
  res.status(201).json(new ApiResponse(201, interest, "Interest expressed successfully."));
});

const invest = asyncHandler(async (req, res) => {
  const investment = await investmentService.invest(
    req.user.id,
    parseInt(req.params.dealId),
    req.body.amount
  );
  res.status(201).json(new ApiResponse(201, investment, "Investment committed successfully."));
});

const getDealInvestors = asyncHandler(async (req, res) => {
  const result = await investmentService.getDealInvestors(
    parseInt(req.params.dealId),
    req.user.id,
    req.user.role,
    req.query
  );
  res.status(200).json(
    new ApiResponse(200, {
      investments: result.investments,
      stats: result.stats,
    }, "Investors fetched successfully.", result.meta)
  );
});

export { expressInterest, invest, getDealInvestors };
