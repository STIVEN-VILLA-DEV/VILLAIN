import { TokenType, TokenStatus } from '@prisma/client';
import { InputJsonValue } from '@prisma/client/runtime/library';
import prisma from '../utils/prisma';
import { ActivationData } from '../types';
import { securityLogger, logger } from '../utils/logger';
import geoip from 'geoip-lite';
import { writeAuditLog } from '../utils/audit';
import { NotFoundError, ForbiddenError } from '../utils/errors';
import { getStrategy } from './tokens/strategies';
import { TokenStrategyInput } from './tokens/base.strategy';
import { generateTokenId } from '../utils/crypto';
import { env } from '../config/env';

interface CreateTokenInput {
  name: string;
  description?: string;
  tokenType: TokenType;
  service?: string;
  provider?: string;
  deployedAt?: string;
  metadata?: Record<string, unknown>;
  createdById: string;
}

export class TokenService {
  async createToken(input: CreateTokenInput) {
    const strategy = getStrategy(input.tokenType);
    let tokenId: string;
    let enrichedMetadata: Record<string, unknown>;

    if (strategy) {
      const result = strategy.generate(input as TokenStrategyInput);
      tokenId = result.tokenId;
      enrichedMetadata = result.metadata;
    } else {
      tokenId = generateTokenId('tok_', 24);
      enrichedMetadata = input.metadata || {};
    }

    const token = await prisma.honeyToken.create({
      data: {
        name: input.name,
        description: input.description,
        tokenType: input.tokenType,
        tokenId,
        deployedAt: input.deployedAt,
        metadata: enrichedMetadata as InputJsonValue,
        createdById: input.createdById,
      },
    });

    logger.info('Honeytoken created', { tokenId, type: input.tokenType, creator: input.createdById });

    await writeAuditLog({
      userId: input.createdById,
      action: 'TOKEN_CREATED',
      resource: 'HoneyToken',
      details: { tokenId, tokenType: input.tokenType, name: input.name },
    });

    return {
      ...token,
      beaconUrl: this.buildBeaconUrl(tokenId, input.tokenType),
    };
  }

  buildBeaconUrl(tokenId: string, type: TokenType): string {
    const base = env.BEACON_BASE_URL;
    switch (type) {
      case 'URL_REDIRECT':
        return `${base}/api/beacon/r/${tokenId}`;
      default:
        return `${base}/api/beacon/e/${tokenId}`;
    }
  }

  async resolveTokenId(tokenId: string) {
    return prisma.honeyToken.findUnique({
      where: { tokenId },
    });
  }

  async getTokens(userId: string, page = 1, limit = 20) {
    const where = { createdById: userId };
    const skip = (page - 1) * limit;

    const [tokens, total] = await prisma.$transaction([
      prisma.honeyToken.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: { select: { activations: true } },
          createdBy: { select: { username: true } },
        },
      }),
      prisma.honeyToken.count({ where }),
    ]);

    return { tokens, total, page, limit, pages: Math.ceil(total / limit) };
  }

  async getActivations(userId: string, page = 1, limit = 50) {
    const where = { token: { createdById: userId } };
    const skip = (page - 1) * limit;

    const [activations, total] = await prisma.$transaction([
      prisma.activation.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          token: {
            select: {
              name: true,
              tokenType: true,
              tokenId: true,
            },
          },
        },
      }),
      prisma.activation.count({ where }),
    ]);

    return { activations, total, page, limit, pages: Math.ceil(total / limit) };
  }

  async getTokenById(id: string, userId: string) {
    const token = await prisma.honeyToken.findUnique({
      where: { id },
      include: {
        activations: { orderBy: { createdAt: 'desc' }, take: 50 },
        createdBy: { select: { username: true, email: true } },
        _count: { select: { activations: true } },
      },
    });

    if (!token) throw new NotFoundError('Token not found');
    if (token.createdById !== userId) throw new ForbiddenError('Access denied');

    return {
      ...token,
      beaconUrl: this.buildBeaconUrl(token.tokenId, token.tokenType),
    };
  }

  async updateToken(id: string, data: { name?: string; description?: string; status?: TokenStatus; deployedAt?: string }, userId: string) {
    const token = await prisma.honeyToken.findUnique({ where: { id } });
    if (!token) throw new NotFoundError('Token not found');
    if (token.createdById !== userId) throw new ForbiddenError('Access denied');

    return prisma.honeyToken.update({ where: { id }, data });
  }

  async deleteToken(id: string, userId: string) {
    const token = await prisma.honeyToken.findUnique({ where: { id } });
    if (!token) throw new NotFoundError('Token not found');
    if (token.createdById !== userId) throw new ForbiddenError('Access denied');

    await prisma.honeyToken.delete({ where: { id } });

    await writeAuditLog({
      userId,
      action: 'TOKEN_DELETED',
      resource: 'HoneyToken',
      details: { tokenId: token.tokenId, tokenName: token.name },
    });
  }

  async handleActivation(rawTokenId: string, activationData: ActivationData): Promise<void> {
    const tokenId = rawTokenId.replace(/\.[^.]+$/, '');

    const token = await prisma.honeyToken.findUnique({
      where: { tokenId },
    });

    if (!token || token.status === TokenStatus.DISABLED) return;

    const geo = geoip.lookup(activationData.ipAddress);
    
    await prisma.activation.create({
      data: {
        tokenId: token.id,
        ipAddress: activationData.ipAddress,
        userAgent: activationData.userAgent,
        referrer: activationData.referrer,
        headers: activationData.headers as InputJsonValue,
        country: geo?.country ?? activationData.country,
        city: geo?.city ?? activationData.city,
        latitude: geo?.ll?.[0] ?? activationData.latitude,
        longitude: geo?.ll?.[1] ?? activationData.longitude,
      },
    });

    await prisma.honeyToken.update({
      where: { id: token.id },
      data: {
        status: TokenStatus.TRIGGERED,
        pingCount: { increment: 1 },
        lastPingAt: new Date(),
      },
    });

    securityLogger.warn('HONEYTOKEN ACTIVATED', {
      tokenId: token.tokenId,
      tokenName: token.name,
      tokenType: token.tokenType,
      ip: activationData.ipAddress,
    });
  }
}

export const tokenService = new TokenService();