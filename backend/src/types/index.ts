import { Request } from 'express';

export interface User {
  id: string;
  email: string;
  username: string;
  isActive: boolean;
  mfaEnabled: boolean;
}

export interface UserResponse {
  id: string;
  email: string;
  username: string;
  mfaEnabled?: boolean;
}

export interface UserWithPassword extends User {
  passwordHash: string;
  mfaSecret: string | null;
}


export interface JwtPayload {
  userId: string;
  email: string;
  sessionId: string;
}

export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}

export interface TokenMetadata {
  description?: string;
  deployedAt?: string;
  tags?: string[];
  customData?: Record<string, unknown>;
}

export interface ActivationData {
  ipAddress: string;
  userAgent?: string;
  referrer?: string;
  headers?: Record<string, string>;
  country?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
}

export interface WebhookPayload {
  tokenId: string;
  tokenName: string;
  tokenType: string;
  activatedAt: string;
  ipAddress: string;
  userAgent?: string;
  referrer?: string;
  location?: string;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  order?: 'asc' | 'desc';
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

export interface SessionWithUser {
  id: string;
  userId: string;
  refreshTokenHash: string;
  userAgent: string | null;
  ipAddress: string | null;
  expiresAt: Date;
  createdAt: Date;
  user: User;
}