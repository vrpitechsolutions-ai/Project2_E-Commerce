import { Router } from 'express';
import { rechargeController as c } from '../controllers/recharge.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import { paymentLimit } from '../middlewares/paymentLimit.middleware';

const router = Router();
router.use(requireAuth);

router.get('/operators', c.operators);
router.get('/lines', c.lines);
router.post('/lines', c.addLine);
router.patch('/lines/:id', c.changeOperator);
router.get('/plans', c.plans);
router.post('/quote', c.quote);
router.get('/', c.history);
router.post('/', paymentLimit, c.pay);

export default router;
