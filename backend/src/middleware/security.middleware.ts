import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { securityLogger } from '../utils/logger';
import { AppError, ErrorCode } from '../utils/errors';
import { Prisma } from '@prisma/client';

export const globalRateLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 min
  max: parseInt(process.env.RATE_LIMIT_MAX || '100'),
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests, please try again later.', code: ErrorCode.TOO_MANY_REQUESTS },
  handler: (req, res, _next, options) => {
    securityLogger.warn('Rate limit exceeded', {
      ip: req.ip,
      path: req.path,
      userAgent: req.headers['user-agent'],
    });
    res.status(429).json(options.message);
  },
});

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 10, 
  skipSuccessfulRequests: true,
  message: { success: false, error: 'Too many login attempts, please try again in 15 minutes.', code: ErrorCode.TOO_MANY_REQUESTS },
  handler: (req, res, _next, options) => {
    securityLogger.warn('Auth rate limit exceeded - possible brute force', {
      ip: req.ip,
      email: req.body?.email ? `${String(req.body.email).slice(0, 3)}***` : 'unknown',
    });
    res.status(429).json(options.message);
  },
});

export const beaconRateLimiter = rateLimit({
  windowMs: 60 * 1000, 
  max: 30,
  message: { success: false, error: 'Too many beacon requests.', code: ErrorCode.TOO_MANY_REQUESTS },
});

export const sanitizeInput = (req: Request, _res: Response, next: NextFunction): void => {
  const sanitize = (obj: Record<string, unknown>): Record<string, unknown> => {
    if (typeof obj !== 'object' || obj === null) return obj;
    return Object.keys(obj).reduce((acc, key) => {
      const cleanKey = key.replace(/[$\.]/g, '');
      const value = obj[key];
      acc[cleanKey] = typeof value === 'object' && value !== null
        ? sanitize(value as Record<string, unknown>)
        : typeof value === 'string'
          ? value.trim().slice(0, 10000) 
          : value;
      return acc;
    }, {} as Record<string, unknown>);
  };

  if (req.body && typeof req.body === 'object') {
    req.body = sanitize(req.body);
  }
  next();
};

export const securityHeaders = (_req: Request, res: Response, next: NextFunction): void => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }

  res.removeHeader('X-Powered-By');
  next();
};

export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    const level = res.statusCode >= 400 ? 'warn' : 'info';
    securityLogger[level]('HTTP Request', {
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
  });
  next();
};

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let status = 500;
  let message = 'Internal server error';
  let code = ErrorCode.INTERNAL_SERVER_ERROR;
  let details = undefined;

  if (err instanceof AppError) {
    status = err.statusCode;
    message = err.message;
    code = err.errorCode;
    details = err.details;
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    status = 400;
    message = 'Database operation failed';
    code = ErrorCode.BAD_REQUEST;
    
    securityLogger.error('Database Error', { prismaCode: err.code, message: err.message });
  } else if (err.name === 'ZodError') {
    status = 400;
    message = 'Validation failed';
    code = ErrorCode.VALIDATION_ERROR;
    details = err.errors;
  }

  securityLogger.error('Unhandled error', {
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    path: req.path,
    method: req.method,
    ip: req.ip,
    code,
  });

  res.status(status).json({
    success: false,
    error: message,
    code,
    ...(details && { details }),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

