import User from '../models/User.js';
import { verify_token } from '../utils/jwt.js';
import { error_response } from '../utils/responses.js';

/**
 * Extracts and verifies the JWT access token from the Authorization header.
 * Attaches the authenticated user to req.user.
 */
export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      const { content, statusCode } = error_response("No authentication token provided", 401, "UNAUTHORIZED");
      return res.status(statusCode).json(content);
    }

    const token = authHeader.split(' ')[1];
    const payload = verify_token(token, 'access');

    if (!payload) {
      const { content, statusCode } = error_response("Invalid or expired token. Please log in again.", 401, "UNAUTHORIZED");
      return res.status(statusCode).json(content);
    }

    const userId = payload.sub;
    if (!userId) {
      const { content, statusCode } = error_response("Invalid token payload", 401, "UNAUTHORIZED");
      return res.status(statusCode).json(content);
    }

    const user = await User.findById(userId);
    if (!user) {
      const { content, statusCode } = error_response("User account not found", 401, "UNAUTHORIZED");
      return res.status(statusCode).json(content);
    }

    if (!user.is_active || user.status !== 'active') {
      const { content, statusCode } = error_response("Your account has been suspended. Contact admin.", 403, "FORBIDDEN");
      return res.status(statusCode).json(content);
    }

    req.user = user;
    next();
  } catch (error) {
    console.error(`Auth middleware error: ${error.message}`);
    const { content, statusCode } = error_response("Internal Server Error", 500, "SERVER_ERROR");
    return res.status(statusCode).json(content);
  }
};

/**
 * Higher-order middleware to enforce specific user roles.
 * Must be used AFTER authenticate middleware.
 */
export const requireRoles = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      const { content, statusCode } = error_response("Authentication required", 401, "UNAUTHORIZED");
      return res.status(statusCode).json(content);
    }

    if (!allowedRoles.includes(req.user.role)) {
      const displayName = allowedRoles.join(' or ');
      const { content, statusCode } = error_response(`${displayName.charAt(0).toUpperCase() + displayName.slice(1)} access required`, 403, "FORBIDDEN");
      return res.status(statusCode).json(content);
    }

    next();
  };
};

// Role-specific shortcuts
export const requireAdmin = [authenticate, requireRoles(['admin'])];
export const requireFaculty = [authenticate, requireRoles(['faculty', 'admin'])];
export const requireStudent = [authenticate, requireRoles(['student'])];
export const requireAnyRole = [authenticate];
export const requireActiveUser = [authenticate];
