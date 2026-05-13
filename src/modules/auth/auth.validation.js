import Joi from "joi";

const registerSchema = {
  body: Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),
    email: Joi.string().email().lowercase().trim().required(),
    password: Joi.string().min(6).max(128).required(),
    role: Joi.string()
      .valid("INVESTOR", "CORPORATE", "ADMIN")
      .required()
      .messages({
        "any.only": "Role must be one of: INVESTOR, CORPORATE, ADMIN",
      }),
  }),
};

const loginSchema = {
  body: Joi.object({
    email: Joi.string().email().lowercase().trim().required(),
    password: Joi.string().required(),
  }),
};

const refreshTokenSchema = {
  body: Joi.object({
    refreshToken: Joi.string().required(),
  }),
};

export { registerSchema, loginSchema, refreshTokenSchema };
