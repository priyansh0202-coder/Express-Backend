import Joi from "joi";

const createDealSchema = {
  body: Joi.object({
    companyName: Joi.string().trim().min(2).max(200).required(),
    industry: Joi.string().trim().min(2).max(100).required(),
    investmentRequired: Joi.number().positive().required(),
    expectedROI: Joi.number().min(0).required(),
    riskLevel: Joi.string().valid("LOW", "MEDIUM", "HIGH").required(),
    description: Joi.string().trim().min(10).max(5000).required(),
    minInvestment: Joi.number().positive().required(),
    maxInvestment: Joi.number().positive().greater(Joi.ref("minInvestment")).required(),
    targetAmount: Joi.number().positive().required(),
    closingDate: Joi.date().iso().greater("now").required(),
    tags: Joi.array().items(Joi.string().trim().max(50)).max(20).default([]),
  }),
};

const updateDealSchema = {
  params: Joi.object({
    id: Joi.number().integer().positive().required(),
  }),
  body: Joi.object({
    companyName: Joi.string().trim().min(2).max(200),
    industry: Joi.string().trim().min(2).max(100),
    investmentRequired: Joi.number().positive(),
    expectedROI: Joi.number().min(0),
    riskLevel: Joi.string().valid("LOW", "MEDIUM", "HIGH"),
    description: Joi.string().trim().min(10).max(5000),
    minInvestment: Joi.number().positive(),
    maxInvestment: Joi.number().positive(),
    targetAmount: Joi.number().positive(),
    closingDate: Joi.date().iso(),
    tags: Joi.array().items(Joi.string().trim().max(50)).max(20),
  }).min(1),
};

const getDealSchema = {
  params: Joi.object({
    id: Joi.number().integer().positive().required(),
  }),
};

const listDealsSchema = {
  query: Joi.object({
    industry: Joi.string().trim(),
    riskLevel: Joi.string().valid("LOW", "MEDIUM", "HIGH"),
    status: Joi.string().valid("OPEN", "PARTIALLY_FILLED", "CLOSED"),
    minROI: Joi.number().min(0),
    maxROI: Joi.number().min(0),
    minInvestment: Joi.number().positive(),
    maxInvestment: Joi.number().positive(),
    search: Joi.string().trim().max(200),
    sort: Joi.string().valid("expectedROI", "closingDate", "interestCount", "createdAt", "currentRaisedAmount").default("createdAt"),
    order: Joi.string().valid("asc", "desc").default("desc"),
    cursor: Joi.number().integer().positive(),
    limit: Joi.number().integer().min(1).max(100).default(20),
  }),
};

export { createDealSchema, updateDealSchema, getDealSchema, listDealsSchema };
