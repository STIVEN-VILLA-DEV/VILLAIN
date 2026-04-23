import prisma from '../utils/prisma';
import { securityLogger } from '../utils/logger';

const MAX_FAILED_ATTEMPTS = 10; 
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; 
const BASE_DELAY_MS = 1000;

export class LoginAttemptTracker {
  async getLockoutTime(email: string): Promise<number> {
    try {
      const fifteenMinutesAgo = new Date(Date.now() - LOCKOUT_DURATION_MS);
      
      const failedAttempts = await prisma.loginAttempt.count({
        where: {
          email: email.toLowerCase(),
          attemptedAt: {
            gt: fifteenMinutesAgo,
          },
        },
      });

      if (failedAttempts < MAX_FAILED_ATTEMPTS) {
        return 0;
      }

      
      const delayMs = BASE_DELAY_MS * Math.pow(2, Math.min(failedAttempts - MAX_FAILED_ATTEMPTS, 10));
      
      
      const lastAttempt = await prisma.loginAttempt.findFirst({
        where: { email: email.toLowerCase() },
        orderBy: { attemptedAt: 'desc' },
      });

      if (!lastAttempt) return 0;

      const lockoutEnd = new Date(lastAttempt.attemptedAt.getTime() + LOCKOUT_DURATION_MS);
      const remaining = lockoutEnd.getTime() - Date.now();

      return Math.max(remaining, delayMs);
    } catch (error) {
      securityLogger.error('Error checking lockout time', { error, email });
      return 0; 
    }
  }

  async recordFailure(email: string, ipAddress?: string): Promise<void> {
    try {
      await prisma.loginAttempt.create({
        data: {
          email: email.toLowerCase(),
          ipAddress: ipAddress || null,
        },
      });
      securityLogger.warn('Failed login attempt recorded', { email, ip: ipAddress });
    } catch (error) {
      securityLogger.error('Error recording login failure', { error, email });
    }
  }

  async clearFailures(email: string): Promise<void> {
    try {
      await prisma.loginAttempt.deleteMany({
        where: { email: email.toLowerCase() },
      });
    } catch (error) {
      securityLogger.error('Error clearing login failures', { error, email });
    }
  }
}

export const loginAttemptTracker = new LoginAttemptTracker();
