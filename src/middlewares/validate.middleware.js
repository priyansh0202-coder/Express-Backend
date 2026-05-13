import ApiError from "../utils/ApiError.js";

const validate = (schema) => {
  return (req, _res, next) => {
    const errors = [];

    for (const property of ["body", "query", "params"]) {
      if (schema[property]) {
        const { error, value } = schema[property].validate(req[property], {
          abortEarly: false,
          stripUnknown: true,
        });

        if (error) {
          const details = error.details.map((detail) => ({
            field: detail.path.join("."),
            message: detail.message.replace(/"/g, ""),
          }));
          errors.push(...details);
        } else {
          req[property] = value;
        }
      }
    }

    if (errors.length > 0) {
      throw new ApiError(400, "Validation failed", errors);
    }

    next();
  };
};

export { validate };
