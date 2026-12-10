import crypto from 'node:crypto';
import { db, mapPublicUser } from './db.js';

export const SESSION_COOKIE_NAME = 'briefready_session';
const SESSION_TTL_DAYS = 7;
const SESSION_MAX_AGE_SECONDS = SESSION_TTL_DAYS * 24 * 60 * 60;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email) {
  return EMAIL_REGEX.test(String(email || '').trim());
}

export function validatePasswordStrength(password) {
  const value = String(password || '');
  const hasMinLength = value.length >= 8;
  const hasUpper = /[A-Z]/.test(value);
  const hasLower = /[a-z]/.test(value);
  const hasNumber = /[0-9]/.test(value);
  return hasMinLength && hasUpper && hasLower && hasNumber;
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== 'string' || !storedHash.includes(':')) {
    return false;
  }
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const expected = Buffer.from(keyHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function hashToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
}

export function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader || typeof cookieHeader !== 'string') return cookies;
  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = part.slice(0, eqIndex).trim();
    const value = part.slice(eqIndex + 1).trim();
    try {
      cookies[key] = decodeURIComponent(value);
    } catch {
      cookies[key] = value;
    }
  }
  return cookies;
}

export function getRequestClientInfo(req) {
  const forwarded = req.headers['x-forwarded-for'];
  const rawIp =
    (typeof forwarded === 'string' && forwarded.split(',')[0]?.trim()) ||
    req.ip ||
    req.socket?.remoteAddress ||
    '';
  const ipAddress = String(rawIp).replace(/^::ffff:/, '').slice(0, 120);
  const userAgent = String(req.headers['user-agent'] || '').slice(0, 300);
  return { ipAddress, userAgent };
}

export function recordUserLogin(req, userRow, eventType = 'login') {
  const { ipAddress, userAgent } = getRequestClientInfo(req);

  db.prepare(
    `UPDATE users
     SET login_count = COALESCE(login_count, 0) + 1,
         last_login_at = datetime('now'),
         last_login_ip = ?,
         last_login_user_agent = ?,
         updated_at = datetime('now')
     WHERE id = ?`
  ).run(ipAddress, userAgent, userRow.id);

  db.prepare(
    `INSERT INTO login_history (user_id, email, full_name, event_type, ip_address, user_agent)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(userRow.id, userRow.email, userRow.full_name, eventType, ipAddress, userAgent);

  return db.prepare('SELECT * FROM users WHERE id = ?').get(userRow.id);
}

export function createSessionForUser(userId) {
  // Clean up expired sessions opportunistically
  db.prepare("DELETE FROM sessions WHERE expires_at <= datetime('now')").run();

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  db.prepare(
    `INSERT INTO sessions (token_hash, user_id, expires_at)
     VALUES (?, ?, datetime('now', '+${SESSION_TTL_DAYS} days'))`
  ).run(tokenHash, userId);

  return { rawToken, tokenHash };
}

export function setSessionCookie(req, res, rawToken) {
  const isHttps = Boolean(req.secure || req.headers['x-forwarded-proto'] === 'https');
  const attrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(rawToken)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${SESSION_MAX_AGE_SECONDS}`,
  ];
  if (isHttps) {
    attrs.push('Secure');
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

export function clearSessionCookie(req, res) {
  const isHttps = Boolean(req.secure || req.headers['x-forwarded-proto'] === 'https');
  const attrs = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
  ];
  if (isHttps) {
    attrs.push('Secure');
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

export function getSessionUserFromRequest(req) {
  const cookies = parseCookies(req.headers.cookie);
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (!rawToken) return null;

  const tokenHash = hashToken(rawToken);
  const row = db
    .prepare(
      `SELECT u.*
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?
         AND s.expires_at > datetime('now')`
    )
    .get(tokenHash);

  if (!row) return null;
  return {
    user: mapPublicUser(row),
    rawRow: row,
    tokenHash,
  };
}

export function requireAuth(req, res, next) {
  const sessionData = getSessionUserFromRequest(req);
  if (!sessionData) {
    return res.status(401).json({
      error: 'Please log in to access your BriefReady workspace.',
      code: 'UNAUTHORIZED',
    });
  }
  req.user = sessionData.user;
  req.sessionTokenHash = sessionData.tokenHash;
  return next();
}
