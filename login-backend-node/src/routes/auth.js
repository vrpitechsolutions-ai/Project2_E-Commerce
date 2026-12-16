import { Router } from 'express';
import { clientIp, currentSession } from '../middleware/auth.js';
import { loginSchema, refreshSchema, validate } from '../schemas.js';
import * as auth from '../services/authService.js';

const router = Router();

const loginHandler = (scope) => async (req, res) => {
  const { identifier, password } = req.body;
  res.json(await auth.login({ identifier, password, scope, ip: clientIp(req), userAgent: req.get('user-agent') }));
};

// Continue button (member)
router.post('/login', validate(loginSchema), loginHandler('member'));
// Staff login (admin dashboard)
router.post('/admin/login', validate(loginSchema), loginHandler('staff'));

// Swap a refresh token for a new pair
router.post('/refresh', validate(refreshSchema), async (req, res) => {
  res.json(await auth.refresh({ refreshToken: req.body.refresh_token, ip: clientIp(req), userAgent: req.get('user-agent') }));
});

// Sign out this device
router.post('/logout', currentSession, async (req, res) => {
  await auth.logout(req.auth.session);
  res.json({ message: 'Signed out' });
});

// Sign out every device
router.post('/logout-all', currentSession, async (req, res) => {
  const count = await auth.logoutAll(req.auth.user.id);
  res.json({ message: `Signed out of ${count} device(s)` });
});

// Who am I?
router.get('/me', currentSession, (req, res) => {
  res.json(auth.userDict(req.auth.user));
});

export default router;
