import express from 'express';
import crypto from 'crypto';
import User from '../models/User.js';
import { create_access_token, create_refresh_token, verify_token } from '../utils/jwt.js';
import { hash_password, verify_password } from '../utils/hashing.js';
import { authenticate } from '../middleware/auth.js';
import { success_response, error_response } from '../utils/responses.js';

const router = express.Router();

// ── Register ──────────────────────────────────────────────────────────────────
router.post('/register', async (req, res, next) => {
  try {
    const { email, username, password, first_name, last_name, phone } = req.body;
    const role_id = req.body.role_id || 3; // 1: admin, 2: faculty, 3: student

    // Check if email already exists
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      const { content, statusCode } = error_response("An account with this email already exists", 400, "BAD_REQUEST");
      return res.status(statusCode).json(content);
    }

    // Check if username already exists
    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      const { content, statusCode } = error_response("This username is already taken", 400, "BAD_REQUEST");
      return res.status(statusCode).json(content);
    }

    const roleMap = { 1: 'admin', 2: 'faculty', 3: 'student' };
    const roleName = roleMap[role_id] || 'student';

    const hashedPassword = await hash_password(password);

    const user = new User({
      email,
      username,
      hashed_password: hashedPassword,
      first_name,
      last_name,
      phone: phone || null,
      role: roleName,
      is_active: true,
      status: 'active'
    });

    await user.save();

    const { content, statusCode } = success_response(
      { id: user._id.toString(), email: user.email, role: user.role },
      "Account created successfully",
      200
    );
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Login ─────────────────────────────────────────────────────────────────────
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    console.log(`Login attempt: email=${email}`);

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      console.warn(`Login failed: User not found for email=${email}`);
      const { content, statusCode } = error_response("Invalid email or password", 401, "UNAUTHORIZED");
      return res.status(statusCode).json(content);
    }

    // Verify password
    const isPasswordValid = await verify_password(password, user.hashed_password);
    if (!isPasswordValid) {
      console.warn(`Login failed: Password mismatch for email=${email}`);
      const { content, statusCode } = error_response("Invalid email or password", 401, "UNAUTHORIZED");
      return res.status(statusCode).json(content);
    }

    if (!user.is_active || user.status !== 'active') {
      const { content, statusCode } = error_response("Your account is deactivated. Contact admin.", 401, "UNAUTHORIZED");
      return res.status(statusCode).json(content);
    }

    // Update last login timestamp
    user.last_login = new Date();
    await user.save();

    // Create tokens
    const tokenData = { sub: user._id.toString(), role: user.role, email: user.email };
    const accessToken = create_access_token(tokenData);
    const refreshToken = create_refresh_token({ sub: user._id.toString() });

    const { content, statusCode } = success_response({
      access_token: accessToken,
      refresh_token: refreshToken,
      token_type: "bearer",
      user: {
        id: user._id.toString(),
        email: user.email,
        username: user.username,
        first_name: user.first_name,
        last_name: user.last_name,
        role: { name: user.role, display_name: user.role.charAt(0).toUpperCase() + user.role.slice(1) },
        avatar: user.avatar,
      }
    }, "Login successful", 200);

    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Get Current User ──────────────────────────────────────────────────────────
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = req.user;
    const { content, statusCode } = success_response({
      id: user._id.toString(),
      email: user.email,
      username: user.username,
      first_name: user.first_name,
      last_name: user.last_name,
      role: { name: user.role, display_name: user.role.charAt(0).toUpperCase() + user.role.slice(1) },
      avatar: user.avatar,
      phone: user.phone,
      status: user.status,
      last_login: user.last_login,
    });
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Refresh Token ─────────────────────────────────────────────────────────────
router.post('/refresh', async (req, res, next) => {
  try {
    const { refresh_token } = req.body;
    const tokenData = verify_token(refresh_token, 'refresh');

    if (!tokenData) {
      const { content, statusCode } = error_response("Invalid or expired refresh token", 401, "UNAUTHORIZED");
      return res.status(statusCode).json(content);
    }

    const user = await User.findById(tokenData.sub);
    if (!user || !user.is_active || user.status !== 'active') {
      const { content, statusCode } = error_response("User not found or deactivated", 401, "UNAUTHORIZED");
      return res.status(statusCode).json(content);
    }

    const newAccessToken = create_access_token({
      sub: user._id.toString(),
      role: user.role,
      email: user.email
    });

    const { content, statusCode } = success_response({
      access_token: newAccessToken,
      token_type: "bearer"
    });
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Forgot Password ───────────────────────────────────────────────────────────
router.post('/forgot-password', async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (user) {
      const token = crypto.randomBytes(32).toString('hex');
      user.password_reset_token = token;
      user.password_reset_expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour expiration
      await user.save();
      // Optional: send_reset_email(user.email, token)
    }

    // Always return success for security reasons
    const { content, statusCode } = success_response(null, "If this email exists, a reset link has been sent.");
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Reset Password ────────────────────────────────────────────────────────────
router.post('/reset-password', async (req, res, next) => {
  try {
    const { token, new_password, confirm_password } = req.body;
    if (new_password !== confirm_password) {
      const { content, statusCode } = error_response("Passwords do not match", 400, "BAD_REQUEST");
      return res.status(statusCode).json(content);
    }

    const user = await User.findOne({ password_reset_token: token });
    if (!user) {
      const { content, statusCode } = error_response("Invalid or expired reset token", 400, "BAD_REQUEST");
      return res.status(statusCode).json(content);
    }

    if (user.password_reset_expires && user.password_reset_expires < new Date()) {
      const { content, statusCode } = error_response("Reset token has expired. Please request a new one.", 400, "BAD_REQUEST");
      return res.status(statusCode).json(content);
    }

    user.hashed_password = await hash_password(new_password);
    user.password_reset_token = null;
    user.password_reset_expires = null;
    await user.save();

    const { content, statusCode } = success_response(null, "Password reset successfully. Please log in.");
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

// ── Change Password ───────────────────────────────────────────────────────────
router.post('/change-password', authenticate, async (req, res, next) => {
  try {
    const { current_password, new_password, confirm_password } = req.body;
    const user = req.user;

    const isPasswordValid = await verify_password(current_password, user.hashed_password);
    if (!isPasswordValid) {
      const { content, statusCode } = error_response("Current password is incorrect", 400, "BAD_REQUEST");
      return res.status(statusCode).json(content);
    }

    if (new_password !== confirm_password) {
      const { content, statusCode } = error_response("New passwords do not match", 400, "BAD_REQUEST");
      return res.status(statusCode).json(content);
    }

    user.hashed_password = await hash_password(new_password);
    user.updated_at = new Date();
    await user.save();

    const { content, statusCode } = success_response(null, "Password changed successfully");
    return res.status(statusCode).json(content);
  } catch (error) {
    next(error);
  }
});

export default router;
