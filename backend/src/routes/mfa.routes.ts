import { Router } from 'express';
import { mfaController } from '../controllers/mfa.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { mfaVerifySchema } from '../utils/schemas';

const router = Router();

router.use(authenticate);

router.post('/generate', mfaController.generateSecret);
router.post('/verify', validate(mfaVerifySchema), mfaController.verify);
router.post('/disable', mfaController.disable);
router.get('/status', mfaController.status);

export default router;