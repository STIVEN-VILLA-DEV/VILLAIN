import { Response } from 'express';
import asyncHandler from 'express-async-handler';
import { tokenService } from '../services/token.service';
import { AuthenticatedRequest } from '../types';

export class TokenController {
  create = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const token = await tokenService.createToken({
      ...req.body,
      createdById: req.user!.userId,
    });
    res.status(201).json({ success: true, data: token });
  });

  list = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    
    const result = await tokenService.getTokens(req.user!.userId, page, limit);
    res.json({ success: true, data: result });
  });

  activations = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;

    const result = await tokenService.getActivations(req.user!.userId, page, limit);
    res.json({ success: true, data: result });
  });

  getOne = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const token = await tokenService.getTokenById(req.params.id, req.user!.userId);
    res.json({ success: true, data: token });
  });

  update = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const token = await tokenService.updateToken(req.params.id, req.body, req.user!.userId);
    res.json({ success: true, data: token });
  });

  delete = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    await tokenService.deleteToken(req.params.id, req.user!.userId);
    res.json({ success: true, message: 'Token deleted successfully' });
  });

  stats = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.userId;
    
    const [total, active, triggered, disabled, recentActivations] = await Promise.all([
      import('../utils/prisma').then(m => m.default.honeyToken.count({ where: { createdById: userId } })),
      import('../utils/prisma').then(m => m.default.honeyToken.count({ where: { createdById: userId, status: 'ACTIVE' } })),
      import('../utils/prisma').then(m => m.default.honeyToken.count({ where: { createdById: userId, status: 'TRIGGERED' } })),
      import('../utils/prisma').then(m => m.default.honeyToken.count({ where: { createdById: userId, status: 'DISABLED' } })),
      import('../utils/prisma').then(m => m.default.activation.findMany({
        where: { token: { createdById: userId } },
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { token: { select: { name: true, tokenType: true } } }
      }))
    ]);

    res.json({
      success: true,
      data: { total, active, triggered, disabled, recentActivations }
    });
  });
}

export const tokenController = new TokenController();
