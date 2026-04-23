import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import prisma from '../utils/prisma';
import { JwtPayload, User, UserResponse } from '../types';
import { securityLogger } from '../utils/logger';
import { mfaService } from './mfa.service';
import { writeAuditLog } from '../utils/audit';
import { loginAttemptTracker } from './login-attempt.service';
import { UnauthorizedError, ConflictError, TooManyRequestsError } from '../utils/errors';
import { env } from '../config/env';
import { SECURITY } from '../constants';
import { hashRefreshToken, generateUuid } from '../utils/crypto';

interface RegisterInput {
  email: string;
  username: string;
  password: string;
}

interface LoginInput {
  email: string;
  password: string;
  userAgent?: string;
  ipAddress?: string;
}

interface LoginResult {
  mfaRequired?: boolean;
  accessToken?: string;
  refreshToken?: string;
  user: UserResponse;
}

export class AuthService {
  async register(input: RegisterInput) {
    const { email, username, password } = input;

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email: email.toLowerCase() }, { username }] },
    });

    if (existing) {
      throw new ConflictError('Email or username already in use');
    }

    const passwordHash = await argon2.hash(password);

    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        username,
        passwordHash,
      },
      select: { id: true, email: true, username: true, createdAt: true },
    });

    securityLogger.info('New user registered', { userId: user.id, email: user.email });

    await writeAuditLog({
      userId: user.id,
      action: 'USER_REGISTERED',
      resource: 'User',
      details: { email: user.email, username: user.username },
    });

    return user;
  }

  async login(input: LoginInput): Promise<LoginResult> {
    const { email, password, userAgent, ipAddress } = input;

    const lockoutMs = await loginAttemptTracker.getLockoutTime(email);
    if (lockoutMs > 0) {
      securityLogger.warn('Login attempt on locked account', { email, ip: ipAddress });
      throw new TooManyRequestsError(`Account locked. Try again later.`);
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    const dummyHash = '$argon2id$v=19$m=65536,t=3,p=4$dummyhashtopreventtimingattacks';
    const passwordMatch = await argon2.verify(
      user?.passwordHash ?? dummyHash,
      password
    );

    if (!user || !passwordMatch || !user.isActive) {
      await loginAttemptTracker.recordFailure(email, ipAddress);
      securityLogger.warn('Failed login attempt', { email, ip: ipAddress });
      throw new UnauthorizedError('Invalid credentials');
    }

    await loginAttemptTracker.clearFailures(email);
    await this.enforceSessionLimit(user.id);

    if (user.mfaEnabled) {
      securityLogger.info('MFA login attempt', { userId: user.id, ip: ipAddress });
      return {
        mfaRequired: true,
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
        },
      };
    }

    return this.createSessionAndTokens(user, userAgent, ipAddress);
  }

  private async enforceSessionLimit(userId: string): Promise<void> {
    const maxSessions = SECURITY.MAX_SESSIONS_PER_USER;
    
    const sessions = await prisma.session.findMany({
      where: {
        userId,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'asc' },
      take: maxSessions + 1,
    });

    if (sessions.length > maxSessions) {
      const toRevoke = sessions.slice(0, sessions.length - maxSessions);
      const toRevokeIds = toRevoke.map(s => s.id);

      await prisma.session.deleteMany({
        where: { id: { in: toRevokeIds } },
      });

      securityLogger.warn('Session limit exceeded - revoked old sessions', {
        userId,
        revokedCount: toRevokeIds.length,
        activeSessions: sessions.length - toRevokeIds.length,
      });
    }
  }

  private async createSessionAndTokens(user: User, userAgent?: string, ipAddress?: string) {
    const sessionId = generateUuid();
    const refreshToken = generateUuid();
    const expiresAt = new Date(Date.now() + SECURITY.SESSION_EXPIRY_DAYS * 24 * 60 * 60 * 1000);

    await prisma.session.create({
      data: {
        id: sessionId,
        userId: user.id,
        refreshTokenHash: hashRefreshToken(refreshToken),
        userAgent,
        ipAddress,
        expiresAt,
      },
    });

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const payload: JwtPayload = {
      userId: user.id,
      email: user.email,
      sessionId,
    };

    const accessToken = jwt.sign(payload, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN,
    } as jwt.SignOptions);

    const newRefreshToken = jwt.sign(
      { sessionId, userId: user.id },
      env.JWT_REFRESH_SECRET,
      { expiresIn: env.JWT_REFRESH_EXPIRES_IN } as jwt.SignOptions
    );

    const newRefreshTokenHash = hashRefreshToken(newRefreshToken);
    await prisma.session.update({
      where: { id: sessionId },
      data: { refreshTokenHash: newRefreshTokenHash },
    });

    securityLogger.info('Successful login', { userId: user.id, ip: ipAddress });

    await writeAuditLog({
      userId: user.id,
      action: 'USER_LOGIN',
      resource: 'Session',
      details: { sessionId, ipAddress },
      ipAddress,
    });

    return {
      accessToken,
      refreshToken: newRefreshToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
      },
    };
  }

  async loginWithMfa(userId: string, totpToken: string, userAgent?: string, ipAddress?: string) {
    const isValid = await mfaService.verify(userId, totpToken);
    if (!isValid) {
      securityLogger.warn('MFA verification failed during login', { userId, ip: ipAddress });
      throw new UnauthorizedError('Invalid MFA token');
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedError('User not found or inactive');
    }

    return this.createSessionAndTokens(user, userAgent, ipAddress);
  }

  async refreshToken(token: string) {
    let payload: { sessionId: string; userId: string };
    try {
      payload = jwt.verify(token, env.JWT_REFRESH_SECRET) as {
        sessionId: string;
        userId: string;
      };
    } catch {
      throw new UnauthorizedError('Invalid refresh token');
    }

    const session = await prisma.session.findUnique({
      where: { id: payload.sessionId },
      include: { user: true },
    });

    if (!session || session.expiresAt < new Date() || !session.user.isActive) {
      throw new UnauthorizedError('Session expired');
    }

    const tokenHash = hashRefreshToken(token);
    if (session.refreshTokenHash !== tokenHash) {
      securityLogger.warn('Refresh token reuse detected — invalidating session', {
        sessionId: session.id,
        userId: session.userId,
      });
      await prisma.session.delete({ where: { id: session.id } });
      throw new UnauthorizedError('Session revoked');
    }

    const newRefreshToken = jwt.sign(
      { sessionId: session.id, userId: session.userId },
      env.JWT_REFRESH_SECRET,
      { expiresIn: env.JWT_REFRESH_EXPIRES_IN } as jwt.SignOptions
    );

    const newAccessToken = jwt.sign(
      {
        userId: session.user.id,
        email: session.user.email,
        sessionId: session.id,
      },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN } as jwt.SignOptions
    );

    await prisma.session.update({
      where: { id: session.id },
      data: { refreshTokenHash: hashRefreshToken(newRefreshToken) },
    });

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  }

  async logout(sessionId: string) {
    await prisma.session.deleteMany({ where: { id: sessionId } });
  }

  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        mfaEnabled: true,
        createdAt: true,
        lastLoginAt: true,
      },
    });

    if (!user) {
      throw new UnauthorizedError('User not found');
    }

    return user;
  }

  async updateProfile(
    userId: string,
    input: { username?: string; currentPassword?: string; newPassword?: string },
    sessionId?: string
  ) {
    const { username, currentPassword, newPassword } = input;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { passwordHash: true, username: true },
    });

    if (!user) {
      throw new UnauthorizedError('User not found');
    }

    if (username && username !== user.username) {
      const existing = await prisma.user.findFirst({
        where: { username, NOT: { id: userId } },
      });

      if (existing) {
        throw new ConflictError('Username already in use');
      }
    }

    if (newPassword) {
      if (!currentPassword) {
        throw new ConflictError('Current password required to set new password');
      }

      const passwordMatch = await argon2.verify(user.passwordHash, currentPassword);
      if (!passwordMatch) {
        throw new UnauthorizedError('Current password is incorrect');
      }
    }

    const updateData: { username?: string; passwordHash?: string } = {};

    if (username && username !== user.username) {
      updateData.username = username;
    }

    if (newPassword) {
      updateData.passwordHash = await argon2.hash(newPassword);
    }

    if (Object.keys(updateData).length > 0) {
      await prisma.user.update({
        where: { id: userId },
        data: updateData,
      });

      securityLogger.info('Profile updated', { userId });

      if (newPassword) {
        await prisma.session.deleteMany({
          where: {
            userId,
            id: { not: sessionId },
          },
        });

        await writeAuditLog({
          userId,
          action: 'PASSWORD_CHANGED',
          resource: 'User',
        });
      }
    }
  }
}

export const authService = new AuthService();