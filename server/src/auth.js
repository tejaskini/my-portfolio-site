import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';

const SECRET = () => process.env.JWT_SECRET;
const authCookieOptions = () => ({
  httpOnly: true,
  sameSite: process.env.COOKIE_SAME_SITE || 'strict',
  secure: process.env.COOKIE_SECURE === 'true',
  path: '/',
});
let adminHash; // hashed once at boot from ADMIN_PASSWORD

export function initAdmin() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, JWT_SECRET } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || !JWT_SECRET) throw new Error('ADMIN_EMAIL, ADMIN_PASSWORD and JWT_SECRET must be set');
  adminHash = bcrypt.hashSync(ADMIN_PASSWORD, 10);
}

export function requireAdmin(req, res, next) {
  try {
    jwt.verify(req.cookies?.token, SECRET());
    next();
  } catch {
    res.status(401).json({ error: 'Unauthorized' });
  }
}

export const isAdmin = (req) => {
  try { jwt.verify(req.cookies?.token, SECRET()); return true; } catch { return false; }
};

const router = Router();

router.post('/login', rateLimit({ windowMs: 15 * 60e3, limit: 10 }), async (req, res) => {
  const { email, password } = req.body ?? {};
  const ok = email === process.env.ADMIN_EMAIL && typeof password === 'string' && (await bcrypt.compare(password, adminHash));
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ role: 'admin' }, SECRET(), { expiresIn: '7d' });
  res.cookie('token', token, { ...authCookieOptions(), maxAge: 7 * 864e5 });
  res.json({ ok: true });
});

router.post('/logout', (req, res) => res.clearCookie('token', authCookieOptions()).json({ ok: true }));
router.get('/me', requireAdmin, (req, res) => res.json({ ok: true }));

export default router;
