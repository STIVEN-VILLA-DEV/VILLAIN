import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';

declare global {
  var __prisma: PrismaClient | undefined;
}

const createPrismaClient = () =>
  new PrismaClient({
    log: [
      { emit: 'event', level: 'query' },
      { emit: 'event', level: 'error' },
      { emit: 'event', level: 'warn' },
    ],
  }) as any;

let prisma = global.__prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  global.__prisma = prisma;
}

prisma.$on('error', (e: any) => {
  const isConnectionError =
    e.message?.includes('Closed') ||
    e.message?.includes('connection') ||
    e.message?.includes('P2002');
  if (isConnectionError) {
    logger.warn('Prisma connection error - will retry', { message: e.message, target: e.target });
  } else {
    logger.error('Prisma error', { message: e.message, target: e.target });
  }
});

prisma.$on('warn', (e: any) => {
  logger.warn('Prisma warning', { message: e.message, target: e.target });
});

let isReconnecting = false;
const withRetry = async <T>(fn: () => Promise<T>, retries = 3): Promise<T> => {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (err: any) {
      const isConnectionError =
        err?.message?.includes('Closed') ||
        err?.message?.includes('connection') ||
        err?.code === 'P2002';
      if (!isConnectionError || i === retries - 1) throw err;
      logger.info(`Prisma retry ${i + 1}/${retries}`);
      await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
    }
  }
  throw new Error('Retry failed');
};

export { withRetry };
export default prisma as PrismaClient;
