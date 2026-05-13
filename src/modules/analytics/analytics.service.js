import prisma from "../../config/prisma.js";
import ApiError from "../../utils/ApiError.js";
import { cache } from "../../config/cache.js";

const getDealAnalytics = async (dealId, userId, userRole) => {
  const cacheKey = `analytics:deal:${dealId}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const deal = await prisma.deal.findFirst({
    where: { id: dealId, isDeleted: false },
    select: {
      id: true,
      companyName: true,
      targetAmount: true,
      currentRaisedAmount: true,
      status: true,
      interestCount: true,
      createdById: true,
      createdAt: true,
    },
  });

  if (!deal) {
    throw new ApiError(404, "Deal not found.");
  }

  if (deal.createdById !== userId && userRole !== "ADMIN") {
    throw new ApiError(403, "Access denied. You can only view analytics for your own deals.");
  }

  const investorStats = await prisma.investment.aggregate({
    where: { dealId, status: "CONFIRMED" },
    _sum: { amount: true },
    _count: { id: true },
  });

  const interestStats = await prisma.interest.aggregate({
    where: { dealId },
    _sum: { amount: true },
    _count: { id: true },
  });

  const conversionRate =
    interestStats._count.id > 0
      ? parseFloat(
          ((investorStats._count.id / interestStats._count.id) * 100).toFixed(2)
        )
      : 0;

  const timeline = await prisma.$queryRaw`
    SELECT
      DATE("createdAt") as date,
      COUNT(*)::int as count,
      SUM(amount) as total_amount
    FROM "Investment"
    WHERE "dealId" = ${dealId} AND status = 'CONFIRMED'
    GROUP BY DATE("createdAt")
    ORDER BY date ASC
  `;

  const topInvestors = await prisma.investment.findMany({
    where: { dealId, status: "CONFIRMED" },
    include: {
      investor: { select: { id: true, name: true } },
    },
    orderBy: { amount: "desc" },
    take: 10,
  });

  const result = {
    deal: {
      id: deal.id,
      companyName: deal.companyName,
      targetAmount: deal.targetAmount,
      currentRaisedAmount: deal.currentRaisedAmount,
      status: deal.status,
      percentageFilled: deal.targetAmount > 0
        ? parseFloat(((deal.currentRaisedAmount / deal.targetAmount) * 100).toFixed(2))
        : 0,
    },
    metrics: {
      totalInvestors: investorStats._count.id || 0,
      totalAmountRaised: investorStats._sum.amount || 0,
      totalInterests: interestStats._count.id || 0,
      totalInterestedAmount: interestStats._sum.amount || 0,
      conversionRate,
    },
    timeline,
    topInvestors: topInvestors.map((inv) => ({
      investor: inv.investor,
      amount: inv.amount,
      date: inv.createdAt,
    })),
  };

  cache.set(cacheKey, result, 300);
  return result;
};

const getOverviewAnalytics = async () => {
  const cacheKey = "analytics:overview";
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const totalDeals = await prisma.deal.count({
    where: { isDeleted: false },
  });

  const dealsByStatus = await prisma.deal.groupBy({
    by: ["status"],
    where: { isDeleted: false },
    _count: { id: true },
  });

  const investmentStats = await prisma.investment.aggregate({
    where: { status: "CONFIRMED" },
    _sum: { amount: true },
    _count: { id: true },
  });

  const uniqueInvestors = await prisma.investment.findMany({
    where: { status: "CONFIRMED" },
    distinct: ["investorId"],
    select: { investorId: true },
  });

  const interestStats = await prisma.interest.aggregate({
    _count: { id: true },
    _sum: { amount: true },
  });

  const conversionRate =
    interestStats._count.id > 0
      ? parseFloat(
          ((investmentStats._count.id / interestStats._count.id) * 100).toFixed(2)
        )
      : 0;

  const topIndustries = await prisma.$queryRaw`
    SELECT d.industry,
           COUNT(i.id)::int as investment_count,
           SUM(i.amount) as total_amount
    FROM "Investment" i
    JOIN "Deal" d ON i."dealId" = d.id
    WHERE i.status = 'CONFIRMED' AND d."isDeleted" = false
    GROUP BY d.industry
    ORDER BY total_amount DESC
    LIMIT 10
  `;

  const result = {
    deals: {
      total: totalDeals,
      byStatus: dealsByStatus.reduce((acc, item) => {
        acc[item.status] = item._count.id;
        return acc;
      }, {}),
    },
    investments: {
      totalAmount: investmentStats._sum.amount || 0,
      totalCount: investmentStats._count.id || 0,
      uniqueInvestors: uniqueInvestors.length,
    },
    interests: {
      totalCount: interestStats._count.id || 0,
      totalAmount: interestStats._sum.amount || 0,
    },
    conversionRate,
    topIndustries,
  };

  cache.set(cacheKey, result, 600);
  return result;
};

const getTrends = async (query) => {
  const cacheKey = `analytics:trends:${JSON.stringify(query)}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const period = query.period || "daily";

  let dateFormat;
  switch (period) {
    case "weekly":
      dateFormat = `DATE_TRUNC('week', "createdAt")`;
      break;
    case "monthly":
      dateFormat = `DATE_TRUNC('month', "createdAt")`;
      break;
    default:
      dateFormat = `DATE("createdAt")`;
  }

  const investmentTrends = await prisma.$queryRawUnsafe(`
    SELECT
      ${dateFormat} as period,
      COUNT(*)::int as count,
      SUM(amount) as total_amount
    FROM "Investment"
    WHERE status = 'CONFIRMED'
    GROUP BY ${dateFormat}
    ORDER BY period DESC
    LIMIT 30
  `);

  const interestTrends = await prisma.$queryRawUnsafe(`
    SELECT
      ${dateFormat} as period,
      COUNT(*)::int as count,
      SUM(amount) as total_amount
    FROM "Interest"
    GROUP BY ${dateFormat}
    ORDER BY period DESC
    LIMIT 30
  `);

  const dealTrends = await prisma.$queryRawUnsafe(`
    SELECT
      ${dateFormat} as period,
      COUNT(*)::int as count
    FROM "Deal"
    WHERE "isDeleted" = false
    GROUP BY ${dateFormat}
    ORDER BY period DESC
    LIMIT 30
  `);

  const result = {
    period,
    investments: investmentTrends,
    interests: interestTrends,
    deals: dealTrends,
  };

  cache.set(cacheKey, result, 600);
  return result;
};

export { getDealAnalytics, getOverviewAnalytics, getTrends };
