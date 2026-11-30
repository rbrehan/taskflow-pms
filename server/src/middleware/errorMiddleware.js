const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  res.status(404);
  next(error);
};

const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200
    ? 500
    : res.statusCode;

  let message = err.message || "Internal Server Error";

  // Invalid MongoDB ObjectId
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource ID.";
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(", ");
  }

  // Duplicate MongoDB value
  if (err.code === 11000) {
    statusCode = 409;
    message = "A record with this value already exists.";
  }

  // Invalid JSON request
  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON request body.";
  }

  const response = {
    success: false,
    message,
  };

  // Show additional details only during development
  if (process.env.NODE_ENV === "development") {
    response.stack = err.stack;
  }

  console.error(err);

  res.status(statusCode).json(response);
};

module.exports = {
  notFound,
  errorHandler,
};