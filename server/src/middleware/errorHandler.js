import { error_response } from '../utils/responses.js';

/**
 * Global Express Error Handling Middleware.
 * Catches all thrown/unhandled errors and formats them into our standard error response structure.
 */
const errorHandler = (err, req, res, next) => {
  console.error('Unhandled error:', err);

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errorCode = err.errorCode || 'SERVER_ERROR';
  let errors = err.errors || null;

  // Handle Mongoose Validation Error
  if (err.name === 'ValidationError') {
    statusCode = 422;
    message = 'Validation failed';
    errorCode = 'VALIDATION_ERROR';
    errors = Object.values(err.errors).map(e => ({
      field: e.path,
      message: e.message
    }));
  }

  // Handle Mongoose CastError (invalid ObjectId format)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid format for field '${err.path}'`;
    errorCode = 'BAD_REQUEST';
  }

  // Handle Mongo duplicate key error (11000)
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue)[0];
    message = `A record with this ${field} already exists`;
    errorCode = 'CONFLICT';
  }

  const { content, statusCode: finalStatus } = error_response(message, statusCode, errorCode, errors);
  res.status(finalStatus).json(content);
};

export default errorHandler;
