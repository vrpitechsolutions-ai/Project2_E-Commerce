import { Router } from 'express';
import { billController as c } from '../controllers/bill.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import { paymentLimit } from '../middlewares/paymentLimit.middleware';

const router = Router();
router.use(requireAuth);

router.get('/categories', c.categories);
router.get('/billers', c.billers);
router.post('/fetch', c.fetch);
router.get('/upcoming', c.upcoming);
router.get('/history', c.history);
router.get('/autopay', c.autopay);
router.put('/autopay', c.setAutopay);
router.post('/:id/pay', paymentLimit, c.pay);

export default router;
