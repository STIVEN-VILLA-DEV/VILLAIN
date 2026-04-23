import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { authService } from '../services/auth.service';
import { passwordResetService } from '../services/password-reset.service';
import { AuthenticatedRequest } from '../types';
import { setAuthCookies, clearAuthCookies } from '../utils/cookie';

export class AuthController {
  register = asyncHandler(async (req: Request, res: Response) => {
    const user = await authService.register(req.body);
    res.status(201).json({ success: true, data: user, message: 'Account created successfully' });
  });

  login = asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.login({
      ...req.body,
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });

    if ('mfaRequired' in result && result.mfaRequired) {
      res.json({
        success: true,
        data: { mfaRequired: true, user: result.user },
      });
      return;
    }

    if (result.accessToken && result.refreshToken) {
      setAuthCookies(res, result.accessToken, result.refreshToken);
    }

    res.json({
      success: true,
      data: {
        user: result.user,
        accessToken: result.accessToken,
      },
    });
  });

  verifyMfa = asyncHandler(async (req: Request, res: Response) => {
    const { userId, token } = req.body;
    const result = await authService.loginWithMfa(userId, token, req.headers['user-agent'], req.ip);

    setAuthCookies(res, result.accessToken, result.refreshToken);

    res.json({
      success: true,
      data: {
        user: result.user,
        accessToken: result.accessToken,
      },
    });
  });

  refresh = asyncHandler(async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      res.status(401).json({ success: false, error: 'Refresh token required' });
      return;
    }

    const result = await authService.refreshToken(refreshToken);
    setAuthCookies(res, result.accessToken, result.refreshToken);

    res.json({
      success: true,
      data: { accessToken: result.accessToken },
    });
  });

  logout = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (req.user?.sessionId) {
      await authService.logout(req.user.sessionId);
    }
    clearAuthCookies(res);
    res.json({ success: true, message: 'Logged out successfully' });
  });

  me = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const user = await authService.getProfile(req.user!.userId);
    res.json({ success: true, data: user });
  });

  updateProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { username, currentPassword, newPassword } = req.body;
    await authService.updateProfile(
      req.user!.userId,
      { username, currentPassword, newPassword },
      req.user!.sessionId
    );
    res.json({ success: true, message: 'Profile updated successfully' });
  });

  forgotPassword = asyncHandler(async (req: Request, res: Response) => {
    const { email } = req.body;
    await passwordResetService.requestReset(email, req.ip);
    res.json({
      success: true,
      message: 'If that email exists, a reset link has been sent',
    });
  });

  resetPassword = asyncHandler(async (req: Request, res: Response) => {
    const { token, password } = req.body;
    await passwordResetService.resetPassword(token, password);
    res.json({
      success: true,
      message: 'Password updated successfully',
    });
  });
}

export const authController = new AuthController();
