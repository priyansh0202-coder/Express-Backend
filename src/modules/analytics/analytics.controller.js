import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import * as analyticsService from "./analytics.service.js";

const getDealAnalytics = asyncHandler(async (req, res) => {
  const result = await analyticsService.getDealAnalytics(
    parseInt(req.params.dealId),
    req.user.id,
    req.user.role
  );
  res.status(200).json(new ApiResponse(200, result, "Deal analytics fetched successfully."));
});

const getOverviewAnalytics = asyncHandler(async (req, res) => {
  const result = await analyticsService.getOverviewAnalytics();
  res.status(200).json(new ApiResponse(200, result, "Overview analytics fetched successfully."));
});

const getTrends = asyncHandler(async (req, res) => {
  const result = await analyticsService.getTrends(req.query);
  res.status(200).json(new ApiResponse(200, result, "Trends fetched successfully."));
});

export { getDealAnalytics, getOverviewAnalytics, getTrends };
