import { Router } from 'express';
import { config } from '../config.js';
import { clientIp } from '../middleware/auth.js';
import { notify } from '../notify.js';
import { forgotSchema, resetSchema, tokenSchema, validate } from '../schemas.js';
import * as svc from '../services/passwordService.js';

const router = Router();

// Step 1: email me a reset link
router.post('/forgot', validate(forgotSchema), async (req, res) => {
  const { address, token } = await svc.requestLink({ email: req.body.email, ip: clientIp(req) });
  const link = token ? svc.buildLink(token) : null;
  if (link) notify.sendResetLink(address, link); // not awaited: the response must not wait for the mail server
  const show = Boolean(link && config.devReturnResetLink && config.appEnv === 'development');
  res.json({ message: svc.GENERIC_MESSAGE, dev_reset_link: show ? link : null });
});

// Step 2: the reset page calls this when it opens (is the link still good?)
router.post('/reset/validate', validate(tokenSchema), async (req, res) => {
  res.json({ valid: true, email: await svc.validateToken({ token: req.body.token }) });
});

// Step 3: save the new password
router.post('/reset', validate(resetSchema), async (req, res) => {
  const email = await svc.resetPassword({ token: req.body.token, newPassword: req.body.new_password, ip: clientIp(req) });
  if (email) notify.sendPasswordChanged(email);
  res.json({ message: 'Password updated. Please sign in with your new password.' });
});

export default router;
