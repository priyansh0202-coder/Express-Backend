import prisma from "../../config/prisma.js";
import ApiError from "../../utils/ApiError.js";
import { flushDealCaches } from "../../config/cache.js";
import { buildPaginationArgs, buildPaginationMeta } from "../../utils/pagination.js";

const expressInterest = async (investorId, dealId, amount) => {
  const deal = await prisma.deal.findFirst({
    where: { id: dealId, isDeleted: false },
  });

  if (!deal) {
    throw new ApiError(404, "Deal not found.");
  }

  if (deal.createdById === investorId) {
    throw new ApiError(400, "You cannot express interest in your own deal.");
  }

  if (deal.status === "CLOSED") {
    throw new ApiError(400, "This deal is closed and no longer accepting interest.");
  }

  if (deal.closingDate <= new Date()) {
    throw new ApiError(400, "This deal has passed its closing date.");
  }

  if (amount < deal.minInvestment) {
    throw new ApiError(400, `Minimum investment amount is ${deal.minInvestment}.`);
  }

  if (amount > deal.maxInvestment) {
    throw new ApiError(400, `Maximum investment amount is ${deal.maxInvestment}.`);
  }

  const existingInterest = await prisma.interest.findUnique({
    where: { investorId_dealId: { investorId, dealId } },
  });

  if (existingInterest) {
    throw new ApiError(409, "You have already expressed interest in this deal.");
  }

  const [interest] = await prisma.$transaction([
    prisma.interest.create({
      data: { investorId, dealId, amount },
      include: {
        deal: {
          select: { id: true, companyName: true, industry: true },
        },
      },
    }),
    prisma.deal.update({
      where: { id: dealId },
      data: { interestCount: { increment: 1 } },
    }),
  ]);

  flushDealCaches();
  return interest;
};

const invest = async (investorId, dealId, amount) => {
  const result = await prisma.$transaction(async (tx) => {
    const [deal] = await tx.$queryRaw`
      SELECT * FROM "Deal"
      WHERE id = ${dealId} AND "isDeleted" = false
      FOR UPDATE
    `;

    if (!deal) {
      throw new ApiError(404, "Deal not found.");
    }

    if (deal.createdById === investorId) {
      throw new ApiError(400, "You cannot invest in your own deal.");
    }

    if (deal.status === "CLOSED") {
      throw new ApiError(400, "This deal is closed and no longer accepting investments.");
    }

    if (deal.closingDate <= new Date()) {
      throw new ApiError(400, "This deal has passed its closing date.");
    }

    if (amount < deal.minInvestment) {
      throw new ApiError(400, `Minimum investment amount is ${deal.minInvestment}.`);
    }

    if (amount > deal.maxInvestment) {
      throw new ApiError(400, `Maximum investment amount is ${deal.maxInvestment}.`);
    }

    const remaining = deal.targetAmount - deal.currentRaisedAmount;
    if (amount > remaining) {
      throw new ApiError(
        400,
        `Investment exceeds remaining capacity. Only ${remaining} is available.`
      );
    }

    const newRaisedAmount = deal.currentRaisedAmount + amount;
    let newStatus = deal.status;

    if (newRaisedAmount >= deal.targetAmount) {
      newStatus = "CLOSED";
    } else if (newRaisedAmount > 0) {
      newStatus = "PARTIALLY_FILLED";
    }

    await tx.deal.update({
      where: { id: dealId },
      data: {
        currentRaisedAmount: newRaisedAmount,
        status: newStatus,
      },
    });

    const investment = await tx.investment.create({
      data: {
        investorId,
        dealId,
        amount,
        status: "CONFIRMED",
      },
      include: {
        deal: {
          select: {
            id: true,
            companyName: true,
            targetAmount: true,
            currentRaisedAmount: true,
            status: true,
          },
        },
      },
    });

    return investment;
  }, {
    isolationLevel: "Serializable",
    maxWait: 10000,
    timeout: 15000,
  });

  flushDealCaches();
  return result;
};

const getDealInvestors = async (dealId, userId, userRole, query) => {
  const deal = await prisma.deal.findFirst({
    where: { id: dealId, isDeleted: false },
  });

  if (!deal) {
    throw new ApiError(404, "Deal not found.");
  }

  if (deal.createdById !== userId && userRole !== "ADMIN") {
    throw new ApiError(403, "You can only view investors for your own deals.");
  }

  const paginationArgs = buildPaginationArgs(query);

  const investments = await prisma.investment.findMany({
    where: { dealId },
    include: {
      investor: {
        select: { id: true, name: true, email: true },
      },
    },
    orderBy: { createdAt: "desc" },
    ...paginationArgs,
  });

  const meta = buildPaginationMeta(investments, paginationArgs.take);

  const stats = await prisma.investment.aggregate({
    where: { dealId, status: "CONFIRMED" },
    _sum: { amount: true },
    _count: { id: true },
  });

  return {
    investments,
    stats: {
      totalInvestors: stats._count.id || 0,
      totalRaised: stats._sum.amount || 0,
      targetAmount: deal.targetAmount,
      percentageFilled: deal.targetAmount > 0
        ? parseFloat(((stats._sum.amount || 0) / deal.targetAmount * 100).toFixed(2))
        : 0,
    },
    meta,
  };
};

export { expressInterest, invest, getDealInvestors };
