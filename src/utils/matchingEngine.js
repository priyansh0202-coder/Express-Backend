const RISK_MAP = { LOW: 1, MEDIUM: 2, HIGH: 3 };

const calcRiskScore = (investorRisk, dealRisk) => {
  const investorVal = RISK_MAP[investorRisk] || 2;
  const dealVal = RISK_MAP[dealRisk] || 2;
  const diff = Math.abs(investorVal - dealVal);
  return Math.max(0, 30 - diff * 15);
};

const calcIndustryScore = (preferredIndustries, dealIndustry, dealTags) => {
  if (!preferredIndustries || preferredIndustries.length === 0) return 12.5;

  const normalizedPreferred = preferredIndustries.map((i) => i.toLowerCase());
  const normalizedIndustry = dealIndustry.toLowerCase();

  if (normalizedPreferred.includes(normalizedIndustry)) return 25;

  if (dealTags && dealTags.length > 0) {
    const normalizedTags = dealTags.map((t) => t.toLowerCase());
    const hasOverlap = normalizedPreferred.some((pref) =>
      normalizedTags.some((tag) => tag.includes(pref) || pref.includes(tag))
    );
    if (hasOverlap) return 12.5;
  }

  return 0;
};

const calcBudgetScore = (minBudget, maxBudget, dealMinInvestment, dealMaxInvestment) => {
  if (!minBudget && !maxBudget) return 10;

  const investorMin = minBudget || 0;
  const investorMax = maxBudget || Infinity;

  if (dealMinInvestment >= investorMin && dealMaxInvestment <= investorMax) return 20;

  if (dealMinInvestment <= investorMax && dealMaxInvestment >= investorMin) return 10;

  return 0;
};

const calcROIScore = (dealROI, maxROI) => {
  if (!maxROI || maxROI === 0) return 7.5;
  return Math.min((dealROI / maxROI) * 15, 15);
};

const calcPopularityScore = (interestCount, maxInterestCount) => {
  if (!maxInterestCount || maxInterestCount === 0) return 5;
  return Math.min((interestCount / maxInterestCount) * 10, 10);
};

const rankDeals = (deals, preferences) => {
  if (!deals || deals.length === 0) return [];

  const maxROI = Math.max(...deals.map((d) => d.expectedROI), 1);
  const maxInterest = Math.max(...deals.map((d) => d.interestCount), 1);

  const scored = deals.map((deal) => {
    const riskScore = calcRiskScore(preferences.riskAppetite, deal.riskLevel);
    const industryScore = calcIndustryScore(
      preferences.preferredIndustries,
      deal.industry,
      deal.tags
    );
    const budgetScore = calcBudgetScore(
      preferences.minBudget,
      preferences.maxBudget,
      deal.minInvestment,
      deal.maxInvestment
    );
    const roiScore = calcROIScore(deal.expectedROI, maxROI);
    const popularityScore = calcPopularityScore(deal.interestCount, maxInterest);

    const totalScore = parseFloat(
      (riskScore + industryScore + budgetScore + roiScore + popularityScore).toFixed(2)
    );

    return {
      ...deal,
      matchScore: totalScore,
      scoreBreakdown: {
        risk: parseFloat(riskScore.toFixed(2)),
        industry: parseFloat(industryScore.toFixed(2)),
        budget: parseFloat(budgetScore.toFixed(2)),
        roi: parseFloat(roiScore.toFixed(2)),
        popularity: parseFloat(popularityScore.toFixed(2)),
      },
    };
  });

  return scored.sort((a, b) => b.matchScore - a.matchScore);
};

export { rankDeals };
