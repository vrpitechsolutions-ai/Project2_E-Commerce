import { Router } from 'express';
import { flightController as c } from '../controllers/flight.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import { paymentLimit } from '../middlewares/paymentLimit.middleware';

const router = Router();
router.use(requireAuth);

router.get('/', c.search);
router.get('/fare-calendar', c.calendar);
router.get('/bookings', c.bookings);
router.post('/bookings', paymentLimit, c.book);
router.get('/:id/seats', c.seats);

export default router;
