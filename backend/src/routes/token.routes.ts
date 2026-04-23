import { Router } from 'express';
import { tokenController } from '../controllers/token.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createTokenSchema, updateTokenSchema } from '../utils/schemas';

const router = Router();

router.use(authenticate);

router.get('/stats', tokenController.stats);
router.get('/activations', tokenController.activations);
router.post('/', validate(createTokenSchema), tokenController.create);
router.get('/', tokenController.list);
router.get('/:id', tokenController.getOne);
router.put('/:id', validate(updateTokenSchema), tokenController.update);
router.delete('/:id', tokenController.delete);

export default router;
