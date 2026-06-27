const authService = require('../services/authService');
const { sendSuccess, sendError } = require('../utils/response');
const { registerSchema, loginSchema } = require('../validators/auth.validator');

class AuthController {
  async register(req, res) {
    try {
      const parsed = registerSchema.parse(req.body);
      const result = await authService.register(parsed);
      return sendSuccess(res, 201, result);
    } catch (error) {
      if (error.name === 'ZodError') {
        return sendError(res, 400, 'Validation failed', error.issues);
      }
      return sendError(res, 400, error.message);
    }
  }

  async login(req, res) {
    try {
      const parsed = loginSchema.parse(req.body);
      const result = await authService.login(parsed);
      return sendSuccess(res, 200, result);
    } catch (error) {
      if (error.name === 'ZodError') {
        return sendError(res, 400, 'Validation failed', error.issues);
      }
      return sendError(res, 401, error.message);
    }
  }

  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        return sendError(res, 400, 'Refresh token is required');
      }

      const result = await authService.refreshToken(refreshToken);
      return sendSuccess(res, 200, result);
    } catch (error) {
      return sendError(res, 401, error.message);
    }
  }

  async me(req, res) {
    try {
      const result = await authService.getProfile(req.user._id);
      return sendSuccess(res, 200, result);
    } catch (error) {
      return sendError(res, 404, error.message);
    }
  }

  async logout(req, res) {
    return sendSuccess(res, 200, { message: 'Logged out successfully' });
  }
}

module.exports = new AuthController();
