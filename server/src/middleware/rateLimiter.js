import rateLimit from 'express-rate-limit';
import { error_response } from '../utils/responses.js';

/**
 * Express Rate Limiting Middleware.
 * Replaces the slowapi package used in FastAPI.
 */
const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  handler: (req, res) => {
    const { content, statusCode } = error_response(
      "Rate limit exceeded. Please try again later.",
      429,
      "RATE_LIMIT_EXCEEDED"
    );
    res.status(statusCode).json(content);
  }
});

export default rateLimiter;
