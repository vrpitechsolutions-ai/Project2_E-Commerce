import { Router } from 'express';
import { bankAccountController as c } from '../controllers/bankAccount.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();
router.use(requireAuth);

router.get('/balances', c.balances);
router.get('/', c.list);
router.post('/', c.create);
router.patch('/:id/primary', c.setPrimary);
router.delete('/:id', c.remove);

export default router;
