import Joi from "joi";

const expressInterestSchema = {
  params: Joi.object({
    dealId: Joi.number().integer().positive().required(),
  }),
  body: Joi.object({
    amount: Joi.number().positive().required(),
  }),
};

const investSchema = {
  params: Joi.object({
    dealId: Joi.number().integer().positive().required(),
  }),
  body: Joi.object({
    amount: Joi.number().positive().required(),
  }),
};

const dealIdParamSchema = {
  params: Joi.object({
    dealId: Joi.number().integer().positive().required(),
  }),
};

export { expressInterestSchema, investSchema, dealIdParamSchema };
