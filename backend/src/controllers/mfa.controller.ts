import { Response } from 'express';
import asyncHandler from 'express-async-handler';
import { mfaService } from '../services/mfa.service';
import { AuthenticatedRequest } from '../types';
import { BadRequestError } from '../utils/errors';

export class MfaController {
  generateSecret = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { secret, otpauthUrl } = await mfaService.generateSecret(req.user!.userId);
    res.json({ success: true, data: { secret, otpauthUrl } });
  });

  verify = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const { token } = req.body;
    const isValid = await mfaService.verifyAndEnable(req.user!.userId, token);

    if (!isValid) {
      throw new BadRequestError('Invalid TOTP token');
    }

    res.json({ success: true, message: 'MFA verified and enabled' });
  });

  disable = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    await mfaService.disable(req.user!.userId);
    res.json({ success: true, message: 'MFA disabled' });
  });

  status = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    const enabled = await mfaService.isEnabled(req.user!.userId);
    res.json({ success: true, data: { enabled } });
  });
}

export const mfaController = new MfaController();
