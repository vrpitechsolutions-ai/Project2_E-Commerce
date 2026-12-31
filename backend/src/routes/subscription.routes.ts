import { Router } from 'express';
import { subscriptionController as c } from '../controllers/subscription.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import { paymentLimit } from '../middlewares/paymentLimit.middleware';

const router = Router();
router.use(requireAuth);

router.get('/plans', c.plans);
router.get('/', c.mine);
router.post('/', paymentLimit, c.subscribe);

export default router;
