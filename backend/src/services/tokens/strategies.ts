import { TokenType } from '@prisma/client';
import { TokenStrategy, TokenStrategyResult, TokenStrategyInput } from './base.strategy';
import { generateTokenId } from '../../utils/crypto';
import {
  generateApiSecret,
  resolveServiceType,
  generateDatabaseConnection,
  generateGitRemoteUrl,
} from '../token-id.generator';

export class ApiKeyStrategy implements TokenStrategy {
  readonly type = TokenType.API_KEY;

  generate(input: TokenStrategyInput): TokenStrategyResult {
    const service = resolveServiceType(this.type, input.service);
    return {
      tokenId: generateApiSecret(service),
      metadata: { ...input.metadata, service },
    };
  }
}

export class DatabaseEntryStrategy implements TokenStrategy {
  readonly type = TokenType.DATABASE_ENTRY;

  generate(input: TokenStrategyInput): TokenStrategyResult {
    const provider = input.provider || 'MONGODB';
    const tokenId = generateDatabaseConnection(provider);
    return {
      tokenId,
      metadata: { ...input.metadata, provider },
    };
  }
}

export class EnvFileStrategy implements TokenStrategy {
  readonly type = TokenType.ENV_FILE;

  generate(input: TokenStrategyInput): TokenStrategyResult {
    const service = resolveServiceType(this.type, input.service);
    const tokenId = generateTokenId('env_', 24);
    return {
      tokenId,
      metadata: {
        ...input.metadata,
        service,
        beaconEndpoint: `/api/beacon/e/${tokenId}`,
      },
    };
  }
}

export class GitCredentialStrategy implements TokenStrategy {
  readonly type = TokenType.GIT_CREDENTIAL;

  generate(input: TokenStrategyInput): TokenStrategyResult {
    const service = resolveServiceType(this.type, input.service);
    const tokenId = generateTokenId('git_', 40);
    const remoteUrl = generateGitRemoteUrl(service);
    return {
      tokenId,
      metadata: {
        ...input.metadata,
        service,
        remoteUrl,
      },
    };
  }
}

export class UrlRedirectStrategy implements TokenStrategy {
  readonly type = TokenType.URL_REDIRECT;

  generate(input: TokenStrategyInput): TokenStrategyResult {
    const tokenId = generateTokenId('url_', 12);
    return {
      tokenId,
      metadata: {
        ...input.metadata,
        beaconUrl: `/api/beacon/r/${tokenId}`,
        redirectUrl: input.metadata?.redirectUrl || '',
      },
    };
  }
}

export const TOKEN_STRATEGIES: TokenStrategy[] = [
  new ApiKeyStrategy(),
  new DatabaseEntryStrategy(),
  new EnvFileStrategy(),
  new GitCredentialStrategy(),
  new UrlRedirectStrategy(),
];

export const STRATEGY_MAP = new Map<TokenType, TokenStrategy>(
  TOKEN_STRATEGIES.map((strategy) => [strategy.type, strategy])
);

export function getStrategy(type: TokenType): TokenStrategy | undefined {
  return STRATEGY_MAP.get(type);
}