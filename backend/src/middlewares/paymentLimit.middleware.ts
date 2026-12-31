import { RequestHandler } from 'express';

// 10 payment attempts per minute per user. Counts are kept in this server's memory.
const hits = new Map<string, number[]>();

export const paymentLimit: RequestHandler = (req, res, next) => {
  const u = (req as any).user;
  const who = String(u?.userId ?? u?.id ?? u?.sub ?? req.ip);
  const now = Date.now();
  const recent = (hits.get(who) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= 10) {
    res.setHeader('Retry-After', String(Math.ceil((60_000 - (now - recent[0])) / 1000)));
    res.status(429).json({ success: false, message: 'Too many payment attempts. Try again shortly.' });
    return;
  }
  hits.set(who, [...recent, now]);
  next();
};
