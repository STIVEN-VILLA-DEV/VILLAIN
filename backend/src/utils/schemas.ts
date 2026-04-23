import { z } from 'zod';

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
  }),
});

export const registerSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    username: z.string().min(3, 'Username must be at least 3 characters'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
  }),
});

export const verifyMfaSchema = z.object({
  body: z.object({
    userId: z.string().cuid(),
    token: z.string().length(6, 'TOTP token must be 6 digits'),
  }),
});

export const createTokenSchema = z.object({
  body: z.object({
    name: z.string().min(3).max(100),
    description: z.string().max(500).optional(),
    tokenType: z.enum([
      'ENV_FILE',
      'API_KEY',
      'GIT_CREDENTIAL',
      'DATABASE_ENTRY',
      'URL_REDIRECT',
    ]),
    service: z.string().optional(),
    provider: z.string().optional(),
    deployedAt: z.string().optional(),
    metadata: z.record(z.unknown()).optional(),
  }),
});

export const updateTokenSchema = z.object({
  params: z.object({
    id: z.string().cuid(),
  }),
  body: z.object({
    name: z.string().min(3).max(100).optional(),
    description: z.string().max(500).optional(),
    status: z.enum(['ACTIVE', 'TRIGGERED', 'DISABLED', 'EXPIRED']).optional(),
    deployedAt: z.string().optional(),
  }),
});

export const tokenIdParamSchema = z.object({
  params: z.object({
    id: z.string(),
  }),
});

export const mfaVerifySchema = z.object({
  body: z.object({
    token: z.string().length(6, 'TOTP token must be 6 digits'),
  }),
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
  }),
});

export const resetPasswordSchema = z.object({
  body: z.object({
    token: z.string().min(1, 'Token is required'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
  }),
});

export const updateProfileSchema = z.object({
  body: z.object({
    username: z.string().min(3, 'Username must be at least 3 characters').optional(),
    currentPassword: z.string().optional(),
    newPassword: z.string().min(8, 'Password must be at least 8 characters').optional(),
  }).refine(
    (data) => data.username || data.newPassword,
    { message: 'At least one field to update is required' }
  ).refine(
    (data) => {
      if (data.newPassword && !data.currentPassword) {
        return false;
      }
      return true;
    },
    { message: 'Current password required to set new password' }
  ),
});