import prisma from '../utils/prisma';
import { InputJsonValue } from '@prisma/client/runtime/library';

interface AuditLogEntry {
  userId?: string;
  action: string;
  resource?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
}

export async function writeAuditLog(entry: AuditLogEntry): Promise<void> {
  try {
    await (prisma.auditLog.create as any)({
      data: {
        userId: entry.userId || null,
        action: entry.action,
        resource: entry.resource || null,
        details: (entry.details as InputJsonValue) || null,
        ipAddress: entry.ipAddress || null,
      },
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('Audit log write failed:', msg);
  }
}
