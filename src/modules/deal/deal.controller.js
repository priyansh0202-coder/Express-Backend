import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import * as dealService from "./deal.service.js";

const createDeal = asyncHandler(async (req, res) => {
  const deal = await dealService.createDeal(req.user.id, req.body);
  res.status(201).json(new ApiResponse(201, deal, "Deal created successfully."));
});

const listDeals = asyncHandler(async (req, res) => {
  const result = await dealService.listDeals(req.query);
  res.status(200).json(new ApiResponse(200, result.deals, "Deals fetched successfully.", result.meta));
});

const getRecommendedDeals = asyncHandler(async (req, res) => {
  const result = await dealService.getRecommendedDeals(req.user.id, req.query);
  res.status(200).json(new ApiResponse(200, result.deals, "Recommended deals fetched successfully.", result.meta));
});

const getDealById = asyncHandler(async (req, res) => {
  const deal = await dealService.getDealById(parseInt(req.params.id));
  res.status(200).json(new ApiResponse(200, deal, "Deal fetched successfully."));
});

const updateDeal = asyncHandler(async (req, res) => {
  const deal = await dealService.updateDeal(parseInt(req.params.id), req.user.id, req.body);
  res.status(200).json(new ApiResponse(200, deal, "Deal updated successfully."));
});

const deleteDeal = asyncHandler(async (req, res) => {
  await dealService.deleteDeal(parseInt(req.params.id), req.user.id);
  res.status(200).json(new ApiResponse(200, null, "Deal deleted successfully."));
});

export { createDeal, listDeals, getRecommendedDeals, getDealById, updateDeal, deleteDeal };
