import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import * as investorService from "./investor.service.js";

const upsertPreferences = asyncHandler(async (req, res) => {
  const preferences = await investorService.upsertPreferences(req.user.id, req.body);
  res.status(200).json(new ApiResponse(200, preferences, "Preferences saved successfully."));
});

const getPreferences = asyncHandler(async (req, res) => {
  const preferences = await investorService.getPreferences(req.user.id);
  res.status(200).json(new ApiResponse(200, preferences, "Preferences fetched successfully."));
});

const getInvestmentHistory = asyncHandler(async (req, res) => {
  const result = await investorService.getInvestmentHistory(req.user.id, req.query);
  res.status(200).json(
    new ApiResponse(200, {
      investments: result.investments,
      stats: result.stats,
    }, "Investment history fetched successfully.", result.meta)
  );
});

export { upsertPreferences, getPreferences, getInvestmentHistory };
