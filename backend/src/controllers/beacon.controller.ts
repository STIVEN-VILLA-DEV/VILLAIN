import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { tokenService } from '../services/token.service';
import { dispatchBeaconResponse } from '../services/beacon-response.service';
import {
  generateEnvFile,
  generateGitCredentialsFile,
  generateNetrcFile,
  generateDatabaseConfig,
  generateApiKeyFile,
} from '../services/file-generator.service';
import { logger } from '../utils/logger';
import { sanitizeString } from '../utils/sanitization';
import { NotFoundError, BadRequestError } from '../utils/errors';

export class BeaconController {
  endpoint = asyncHandler(async (req: Request, res: Response) => {
    const { tokenId } = req.params;

    const token = await this.resolveToken(tokenId);
    if (token) {
      dispatchBeaconResponse(res, token.tokenType, token.metadata as Record<string, string> | undefined);
    } else {
      res.status(404).json({ error: 'not_found' });
    }

    this.processActivation(tokenId, req)
      .then(() => logger.debug('Beacon activated', { tokenId }))
      .catch((err) => logger.error('Beacon endpoint error', { error: err.message, tokenId }));
  });

  link = asyncHandler(async (req: Request, res: Response) => {
    const { tokenId } = req.params;
    const token = await this.resolveToken(tokenId);

    if (token) {
      const metadata = (token.metadata as Record<string, string> | undefined);
      const redirectUrl = metadata?.redirectUrl;
      dispatchBeaconResponse(res, 'URL_REDIRECT', redirectUrl ? { redirectUrl } : undefined);
    } else {
      dispatchBeaconResponse(res, 'URL_REDIRECT');
    }

    this.processActivation(tokenId, req).catch((err) =>
      logger.error('Link beacon error', { error: err.message, tokenId })
    );
  });

  ping = asyncHandler(async (req: Request, res: Response) => {
    const { tokenId } = req.params;
    const token = await this.resolveToken(tokenId);

    if (token) {
      dispatchBeaconResponse(res, token.tokenType, token.metadata as Record<string, string> | undefined);
    } else {
      res.status(404).json({ error: 'not_found' });
    }

    this.processActivation(tokenId, req).catch((err) =>
      logger.error('Ping beacon error', { error: err.message, tokenId })
    );
  });

  downloadFile = asyncHandler(async (req: Request, res: Response) => {
    const { tokenId, fileType } = req.params;

    const token = await this.resolveToken(tokenId);
    if (!token) {
      throw new NotFoundError('Token not found');
    }

    let content: string | Buffer;
    let filename: string;
    let contentType: string;

    switch (fileType) {
      case 'env': {
        const service = (token.metadata as Record<string, string> | undefined)?.service;
        content = generateEnvFile({
          beaconUrl: tokenService.buildBeaconUrl(token.tokenId, token.tokenType),
          service,
          tokenName: token.name,
        });
        filename = `${this.safeFilename(token.name)}.env`;
        contentType = 'text/plain';
        break;
      }

      case 'git-credentials': {
        const service = (token.metadata as Record<string, string> | undefined)?.service;
        const remoteUrl = (token.metadata as Record<string, string> | undefined)?.remoteUrl;
        content = generateGitCredentialsFile({
          tokenValue: token.tokenId,
          remoteUrl,
          service,
        });
        filename = '.git-credentials';
        contentType = 'text/plain';
        break;
      }

      case 'netrc': {
        const service = (token.metadata as Record<string, string> | undefined)?.service;
        content = generateNetrcFile({
          tokenValue: token.tokenId,
          service,
        });
        filename = '.netrc';
        contentType = 'text/plain';
        break;
      }

      case 'database-config': {
        const provider = (token.metadata as Record<string, string> | undefined)?.provider;
        content = generateDatabaseConfig({
          connectionString: token.tokenId,
          provider,
        });
        filename = `database-config.${provider?.toLowerCase() === 'postgres' ? 'env' : 'conf'}`;
        contentType = 'text/plain';
        break;
      }

      case 'api-key-config': {
        const service = (token.metadata as Record<string, string> | undefined)?.service;
        content = generateApiKeyFile({
          tokenValue: token.tokenId,
          service,
        });
        filename = `api-config.env`;
        contentType = 'text/plain';
        break;
      }

      default:
        throw new BadRequestError('Invalid file type');
    }

    res.type(contentType);
    res.attachment(filename);
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.send(content);
  });

  private safeFilename(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 50) || 'token';
  }

  private async resolveToken(rawTokenId: string) {
    return tokenService.resolveTokenId(rawTokenId);
  }

  private async processActivation(tokenId: string, req: Request): Promise<void> {
    const ip = this.extractIp(req);
    const headers = this.safeHeaders(req);

    const rawUserAgent = req.headers['user-agent'];
    const rawReferrer = (req.headers.referer || req.headers.referrer) as string | undefined;

    await tokenService.handleActivation(tokenId, {
      ipAddress: ip,
      userAgent: rawUserAgent ? sanitizeString(rawUserAgent, 500) : undefined,
      referrer: rawReferrer ? sanitizeString(rawReferrer, 500) : undefined,
      headers,
    });
  }

  private extractIp(req: Request): string {
    const forwarded = req.headers['x-forwarded-for'];
    if (forwarded) {
      return String(forwarded).split(',')[0].trim();
    }
    return req.socket.remoteAddress || req.ip || '0.0.0.0';
  }

  private safeHeaders(req: Request): Record<string, string> {
    const safe: Record<string, string> = {};
    const allowed = ['user-agent', 'accept', 'accept-language', 'referer', 'referrer', 'origin', 'x-forwarded-for'];
    for (const key of allowed) {
      const val = req.headers[key];
      if (val) safe[key] = sanitizeString(String(val), 500);
    }
    return safe;
  }
}

export const beaconController = new BeaconController();