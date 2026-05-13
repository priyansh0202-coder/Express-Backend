import Joi from "joi";

const upsertPreferencesSchema = {
  body: Joi.object({
    riskAppetite: Joi.string().valid("LOW", "MEDIUM", "HIGH").required(),
    preferredIndustries: Joi.array()
      .items(Joi.string().trim().max(100))
      .min(1)
      .max(20)
      .required(),
    minBudget: Joi.number().positive().required(),
    maxBudget: Joi.number().positive().greater(Joi.ref("minBudget")).required(),
  }),
};

export { upsertPreferencesSchema };
