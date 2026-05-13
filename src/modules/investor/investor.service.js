import prisma from "../../config/prisma.js";
import ApiError from "../../utils/ApiError.js";
import { flushByPrefix } from "../../config/cache.js";
import { buildPaginationArgs, buildPaginationMeta } from "../../utils/pagination.js";

const upsertPreferences = async (investorId, data) => {
  const preferences = await prisma.investorPreference.upsert({
    where: { investorId },
    update: data,
    create: {
      ...data,
      investorId,
    },
  });

  flushByPrefix(`deals:recommended:${investorId}`);

  return preferences;
};

const getPreferences = async (investorId) => {
  const preferences = await prisma.investorPreference.findUnique({
    where: { investorId },
  });

  if (!preferences) {
    throw new ApiError(404, "Preferences not set. Please set your investor preferences.");
  }

  return preferences;
};

const getInvestmentHistory = async (investorId, query) => {
  const paginationArgs = buildPaginationArgs(query);

  const investments = await prisma.investment.findMany({
    where: { investorId },
    include: {
      deal: {
        select: {
          id: true,
          companyName: true,
          industry: true,
          expectedROI: true,
          riskLevel: true,
          status: true,
          targetAmount: true,
          currentRaisedAmount: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    ...paginationArgs,
  });

  const meta = buildPaginationMeta(investments, paginationArgs.take);

  const stats = await prisma.investment.aggregate({
    where: { investorId, status: "CONFIRMED" },
    _sum: { amount: true },
    _count: { id: true },
  });

  return {
    investments,
    stats: {
      totalInvested: stats._sum.amount || 0,
      totalDeals: stats._count.id || 0,
    },
    meta,
  };
};

export { upsertPreferences, getPreferences, getInvestmentHistory };
