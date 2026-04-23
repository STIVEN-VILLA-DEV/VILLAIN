import argon2 from 'argon2';
import prisma from '../utils/prisma';
import { securityLogger } from '../utils/logger';
import { writeAuditLog } from '../utils/audit';
import { emailService } from './email.service';
import { secureRandomBytes } from '../utils/crypto';
import { SECURITY } from '../constants';
import { NotFoundError, BadRequestError, TooManyRequestsError } from '../utils/errors';

interface ForgotPasswordResult {
  emailSent: boolean;
}

interface ResetPasswordResult {
  success: boolean;
}

interface RateLimitEntry {
  timestamp: number;
}

class PasswordResetService {
  private rateLimitCache = new Map<string, RateLimitEntry>();

  async requestReset(email: string, ipAddress?: string): Promise<ForgotPasswordResult> {
    const now = Date.now();
    const lastRequest = this.rateLimitCache.get(email);

    if (lastRequest) {
      const elapsed = now - lastRequest.timestamp;
      if (elapsed < SECURITY.PASSWORD_RESET_RATE_LIMIT_MS) {
        throw new TooManyRequestsError('Please wait before requesting another reset email');
      }
    }

    this.rateLimitCache.set(email, { timestamp: now });

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (user) {
      await this.deleteExistingTokens(user.id);
      
      const token = secureRandomBytes(32);
      const expiresAt = new Date(now + SECURITY.PASSWORD_RESET_TOKEN_EXPIRY_MINUTES * 60 * 1000);

      await prisma.passwordReset.create({
        data: {
          userId: user.id,
          token,
          expiresAt,
        },
      });

      const emailSent = await emailService.sendPasswordResetEmail(user.email, token);

      if (emailSent) {
        securityLogger.info('Password reset requested', {
          userId: user.id,
          email: user.email,
          ip: ipAddress,
        });
      }

      await writeAuditLog({
        userId: user.id,
        action: 'PASSWORD_RESET_REQUESTED',
        resource: 'User',
        ipAddress,
      });
    }

    return { emailSent: true };
  }

  async resetPassword(token: string, newPassword: string): Promise<ResetPasswordResult> {
    const normalizedToken = token.trim().toLowerCase();

    const reset = await prisma.passwordReset.findUnique({
      where: { token: normalizedToken },
      include: { user: true },
    });

    if (!reset) {
      throw new NotFoundError('Invalid or expired reset token');
    }

    if (reset.expiresAt < new Date()) {
      await this.deleteResetToken(reset.id);
      throw new BadRequestError('Reset token has expired. Please request a new one.');
    }

    if (reset.usedAt) {
      await this.deleteResetToken(reset.id);
      throw new BadRequestError('This reset link has already been used');
    }

    if (!reset.user.isActive) {
      throw new BadRequestError('Account is disabled');
    }

    const passwordHash = await argon2.hash(newPassword);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: reset.userId },
        data: { passwordHash },
      }),
      prisma.passwordReset.update({
        where: { id: reset.id },
        data: { usedAt: new Date() },
      }),
      prisma.session.deleteMany({
        where: { userId: reset.userId },
      }),
    ]);

    securityLogger.info('Password reset completed', {
      userId: reset.userId,
    });

    await writeAuditLog({
      userId: reset.userId,
      action: 'PASSWORD_RESET_COMPLETED',
      resource: 'User',
    });

    return { success: true };
  }

  private async deleteExistingTokens(userId: string): Promise<void> {
    await prisma.passwordReset.deleteMany({
      where: { userId },
    });
  }

  private async deleteResetToken(id: string): Promise<void> {
    await prisma.passwordReset.delete({
      where: { id },
    }).catch(() => {});
  }
}

export const passwordResetService = new PasswordResetService();