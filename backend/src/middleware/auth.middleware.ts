import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AuthenticatedRequest, JwtPayload } from '../types';
import prisma from '../utils/prisma';
import { logger } from '../utils/logger';
import { env } from '../config/env';

export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let token: string | undefined;

    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else {
      token = req.cookies?.accessToken;
    }

    if (!token) {
      res.status(401).json({ success: false, error: 'Authentication required' });
      return;
    }

    let payload: JwtPayload;
    try {
      payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    } catch (err) {
      const errorMessage = err instanceof jwt.TokenExpiredError ? 'Token expired' : 'Invalid token';
      res.status(401).json({ success: false, error: errorMessage });
      return;
    }

    const session = await prisma.session.findUnique({
      where: { id: payload.sessionId },
      include: { user: { select: { id: true, isActive: true } } },
    });

    if (!session || session.expiresAt < new Date()) {
      res.status(401).json({ success: false, error: 'Session expired or revoked' });
      return;
    }

    if (!session.user.isActive) {
      res.status(403).json({ success: false, error: 'Account disabled' });
      return;
    }

    req.user = payload;
    next();
  } catch (error) {
    logger.error('Authentication middleware error', { error });
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
};