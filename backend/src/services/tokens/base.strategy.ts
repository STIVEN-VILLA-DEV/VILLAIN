import { TokenType } from '@prisma/client';

export interface TokenStrategyResult {
  tokenId: string;
  metadata: Record<string, unknown>;
}

export interface TokenStrategyInput {
  name?: string;
  service?: string;
  provider?: string;
  metadata?: Record<string, unknown>;
}

export interface TokenStrategy {
  readonly type: TokenType;
  generate(input: TokenStrategyInput): TokenStrategyResult;
}
