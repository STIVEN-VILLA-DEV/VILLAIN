import { TOTP } from 'otpauth';
import prisma from '../utils/prisma';
import { securityLogger } from '../utils/logger';
import { writeAuditLog } from '../utils/audit';
import { SECURITY } from '../constants';
import { BadRequestError } from '../utils/errors';
import { encryptionService } from './encryption.service';

const { MFA_ISSUER: ISSUER, MFA_DIGITS: DIGITS, MFA_PERIOD: PERIOD, MFA_WINDOW: WINDOW } = SECURITY;

export class MfaService {
  
  async generateSecret(userId: string): Promise<{ secret: string; otpauthUrl: string }> {
    const totp = new TOTP({
      issuer: ISSUER,
      label: userId,
      algorithm: 'SHA1',
      digits: DIGITS,
      period: PERIOD,
    });

    const secret = totp.secret.base32;
    const otpauthUrl = totp.toString();

    
    const encryptedSecret = encryptionService.encrypt(secret);

    await prisma.user.update({
      where: { id: userId },
      data: { mfaSecret: encryptedSecret, mfaEnabled: false },
    });

    securityLogger.info('MFA secret generated', { userId });

    await writeAuditLog({
      userId,
      action: 'MFA_SECRET_GENERATED',
      resource: 'User',
      details: { mfaEnabled: false },
    });

    return { secret, otpauthUrl };
  }

  
  async verifyAndEnable(userId: string, token: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { mfaSecret: true, mfaEnabled: true },
    });

    if (!user?.mfaSecret) {
      throw new BadRequestError('MFA secret not found. Generate one first.');
    }

    
    let secret: string;
    try {
      secret = encryptionService.decrypt(user.mfaSecret);
    } catch {
      throw new BadRequestError('Invalid MFA secret. Please regenerate.');
    }

    const totp = new TOTP({
      issuer: ISSUER,
      label: userId,
      algorithm: 'SHA1',
      digits: DIGITS,
      period: PERIOD,
      secret,
    });

    const delta = totp.validate({ token, window: WINDOW });

    if (delta === null) {
      securityLogger.warn('MFA verification failed', { userId });
      return false;
    }

    if (!user.mfaEnabled) {
      await prisma.user.update({
        where: { id: userId },
        data: { mfaEnabled: true },
      });
      securityLogger.info('MFA enabled', { userId });

      await writeAuditLog({
        userId,
        action: 'MFA_ENABLED',
        resource: 'User',
      });
    }

    return true;
  }

 
  async verify(userId: string, token: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { mfaSecret: true, mfaEnabled: true },
    });

    if (!user?.mfaEnabled || !user.mfaSecret) {
      return false;
    }

    
    let secret: string;
    try {
      secret = encryptionService.decrypt(user.mfaSecret);
    } catch {
      securityLogger.error('Failed to decrypt MFA secret', { userId });
      return false;
    }

    const totp = new TOTP({
      issuer: ISSUER,
      label: userId,
      algorithm: 'SHA1',
      digits: DIGITS,
      period: PERIOD,
      secret,
    });

    const delta = totp.validate({ token, window: WINDOW });
    return delta !== null;
  }

  async disable(userId: string): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: { mfaSecret: null, mfaEnabled: false },
    });
    securityLogger.info('MFA disabled', { userId });

    await writeAuditLog({
      userId,
      action: 'MFA_DISABLED',
      resource: 'User',
    });
  }

  async isEnabled(userId: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { mfaEnabled: true },
    });
    return user?.mfaEnabled ?? false;
  }

 
  async rotateSecret(userId: string): Promise<{ secret: string; otpauthUrl: string }> {
    return this.generateSecret(userId);
  }
}

export const mfaService = new MfaService();