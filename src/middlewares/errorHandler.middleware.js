import ApiError from "../utils/ApiError.js";
import env from "../config/env.js";

const errorHandler = (err, _req, res, _next) => {
  let error = err;

  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || 500;
    const message = error.message || "Internal Server Error";
    error = new ApiError(statusCode, message, [], err.stack);
  }

  const response = {
    success: false,
    statusCode: error.statusCode,
    message: error.message,
    ...(error.errors.length > 0 && { errors: error.errors }),
    ...(env.NODE_ENV === "development" && { stack: error.stack }),
  };

  console.error(`❌ [${error.statusCode}] ${error.message}`);
  if (env.NODE_ENV === "development" && error.stack) {
    console.error(error.stack);
  }

  return res.status(error.statusCode).json(response);
};

export { errorHandler };
