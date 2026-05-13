import prisma from "../../config/prisma.js";
import ApiError from "../../utils/ApiError.js";
import { buildPaginationArgs, buildPaginationMeta } from "../../utils/pagination.js";
import { rankDeals } from "../../utils/matchingEngine.js";
import { cache, flushDealCaches } from "../../config/cache.js";

const RISK_SCORE_MAP = { LOW: 1, MEDIUM: 2, HIGH: 3 };

const DEAL_LIST_SELECT = {
  id: true,
  companyName: true,
  industry: true,
  investmentRequired: true,
  expectedROI: true,
  riskLevel: true,
  riskScore: true,
  status: true,
  description: true,
  minInvestment: true,
  maxInvestment: true,
  targetAmount: true,
  currentRaisedAmount: true,
  closingDate: true,
  tags: true,
  interestCount: true,
  createdAt: true,
  updatedAt: true,
  createdBy: {
    select: { id: true, name: true },
  },
};

const createDeal = async (userId, data) => {
  const deal = await prisma.deal.create({
    data: {
      ...data,
      riskScore: RISK_SCORE_MAP[data.riskLevel],
      createdById: userId,
    },
    include: {
      createdBy: { select: { id: true, name: true } },
    },
  });

  flushDealCaches();
  return deal;
};

const getDealById = async (dealId) => {
  const deal = await prisma.deal.findFirst({
    where: { id: dealId, isDeleted: false },
    include: {
      createdBy: { select: { id: true, name: true, email: true } },
      _count: { select: { investments: true, interests: true } },
    },
  });

  if (!deal) {
    throw new ApiError(404, "Deal not found.");
  }

  return deal;
};

const listDeals = async (query) => {
  const paginationArgs = buildPaginationArgs(query);

  const where = { isDeleted: false };

  if (query.industry) where.industry = { equals: query.industry, mode: "insensitive" };
  if (query.riskLevel) where.riskLevel = query.riskLevel;
  if (query.status) where.status = query.status;

  if (query.minROI || query.maxROI) {
    where.expectedROI = {};
    if (query.minROI) where.expectedROI.gte = parseFloat(query.minROI);
    if (query.maxROI) where.expectedROI.lte = parseFloat(query.maxROI);
  }

  if (query.minInvestment || query.maxInvestment) {
    where.minInvestment = {};
    if (query.minInvestment) where.minInvestment.gte = parseFloat(query.minInvestment);
    if (query.maxInvestment) where.minInvestment.lte = parseFloat(query.maxInvestment);
  }

  if (query.search) {
    where.OR = [
      { companyName: { contains: query.search, mode: "insensitive" } },
      { description: { contains: query.search, mode: "insensitive" } },
      { tags: { has: query.search } },
    ];
  }

  const orderBy = {};
  const sortField = query.sort || "createdAt";
  const sortOrder = query.order || "desc";
  orderBy[sortField] = sortOrder;

  const deals = await prisma.deal.findMany({
    where,
    select: DEAL_LIST_SELECT,
    orderBy,
    ...paginationArgs,
  });

  const meta = buildPaginationMeta(deals, paginationArgs.take);

  return { deals, meta };
};

const updateDeal = async (dealId, userId, data) => {
  const deal = await prisma.deal.findFirst({
    where: { id: dealId, isDeleted: false },
  });

  if (!deal) {
    throw new ApiError(404, "Deal not found.");
  }

  if (deal.createdById !== userId) {
    throw new ApiError(403, "You can only update your own deals.");
  }

  const updateData = { ...data };
  if (data.riskLevel) {
    updateData.riskScore = RISK_SCORE_MAP[data.riskLevel];
  }

  const updatedDeal = await prisma.deal.update({
    where: { id: dealId },
    data: updateData,
    include: {
      createdBy: { select: { id: true, name: true } },
    },
  });

  flushDealCaches();
  return updatedDeal;
};

const deleteDeal = async (dealId, userId) => {
  const deal = await prisma.deal.findFirst({
    where: { id: dealId, isDeleted: false },
  });

  if (!deal) {
    throw new ApiError(404, "Deal not found.");
  }

  if (deal.createdById !== userId) {
    throw new ApiError(403, "You can only delete your own deals.");
  }

  await prisma.deal.update({
    where: { id: dealId },
    data: { isDeleted: true, status: "CLOSED" },
  });

  flushDealCaches();
};

const getRecommendedDeals = async (investorId, query) => {
  const cacheKey = `deals:recommended:${investorId}:${JSON.stringify(query)}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const preferences = await prisma.investorPreference.findUnique({
    where: { investorId },
  });

  if (!preferences) {
    throw new ApiError(400, "Please set your investor preferences first before getting recommendations.");
  }

  const deals = await prisma.deal.findMany({
    where: {
      isDeleted: false,
      status: { in: ["OPEN", "PARTIALLY_FILLED"] },
      closingDate: { gt: new Date() },
    },
    select: DEAL_LIST_SELECT,
  });

  const rankedDeals = rankDeals(deals, preferences);

  const limit = parseInt(query.limit) || 20;
  const offset = parseInt(query.cursor) ? rankedDeals.findIndex((d) => d.id === parseInt(query.cursor)) + 1 : 0;
  const paginated = rankedDeals.slice(offset, offset + limit);

  const result = {
    deals: paginated,
    meta: {
      hasMore: offset + limit < rankedDeals.length,
      nextCursor: paginated.length > 0 ? paginated[paginated.length - 1].id : null,
      count: paginated.length,
      totalMatched: rankedDeals.length,
    },
  };

  cache.set(cacheKey, result, 300);
  return result;
};

const autoUpdateDealStatuses = async () => {
  const now = new Date();

  await prisma.deal.updateMany({
    where: {
      isDeleted: false,
      status: { not: "CLOSED" },
      closingDate: { lte: now },
    },
    data: { status: "CLOSED" },
  });

  await prisma.$executeRaw`
    UPDATE "Deal"
    SET status = 'CLOSED', "updatedAt" = NOW()
    WHERE "isDeleted" = false
      AND status != 'CLOSED'
      AND "currentRaisedAmount" >= "targetAmount"
  `;

  await prisma.$executeRaw`
    UPDATE "Deal"
    SET status = 'PARTIALLY_FILLED', "updatedAt" = NOW()
    WHERE "isDeleted" = false
      AND status = 'OPEN'
      AND "currentRaisedAmount" > 0
      AND "currentRaisedAmount" < "targetAmount"
      AND "closingDate" > NOW()
  `;

  flushDealCaches();
};

export {
  createDeal,
  getDealById,
  listDeals,
  updateDeal,
  deleteDeal,
  getRecommendedDeals,
  autoUpdateDealStatuses,
};
