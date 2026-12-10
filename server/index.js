import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { analyzeClientRequest, updateAnalysisWithClarifications } from './geminiService.js';
import { db, mapPublicUser, mapBriefRow } from './db.js';
import {
  isValidEmail,
  validatePasswordStrength,
  hashPassword,
  verifyPassword,
  createSessionForUser,
  recordUserLogin,
  setSessionCookie,
  clearSessionCookie,
  getSessionUserFromRequest,
  requireAuth,
} from './auth.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.set('trust proxy', 1);
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '2mb' }));

function isApiKeyConfigured() {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'your_gemini_api_key_here');
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    apiKeyConfigured: isApiKeyConfigured(),
    model: process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite',
    authEnabled: true,
    database: 'sqlite',
  });
});

// ============================================================================
// Authentication & Profile Routes
// ============================================================================

app.get('/api/auth/me', (req, res) => {
  const sessionData = getSessionUserFromRequest(req);
  if (!sessionData) {
    return res.json({ user: null });
  }
  return res.json({ user: sessionData.user });
});

app.post('/api/auth/signup', (req, res) => {
  try {
    const { fullName, email, password } = req.body || {};
    const cleanName = String(fullName || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();

    if (!cleanName) {
      return res.status(400).json({ error: 'Full name is required.', code: 'VALIDATION_ERROR' });
    }
    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.', code: 'VALIDATION_ERROR' });
    }
    if (!validatePasswordStrength(password)) {
      return res.status(400).json({
        error: 'Password must be at least 8 characters and include uppercase, lowercase, and a number.',
        code: 'WEAK_PASSWORD',
      });
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    if (existing) {
      return res.status(409).json({
        error: 'An account with this email address already exists. Please log in instead.',
        code: 'EMAIL_EXISTS',
      });
    }

    const passwordHash = hashPassword(password);
    const result = db
      .prepare('INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)')
      .run(cleanName, cleanEmail, passwordHash);

    const userId = Number(result.lastInsertRowid);
    const createdUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    const updatedUser = recordUserLogin(req, createdUser, 'signup');
    const { rawToken } = createSessionForUser(userId);
    setSessionCookie(req, res, rawToken);

    return res.status(201).json({ user: mapPublicUser(updatedUser) });
  } catch (err) {
    console.error('[/api/auth/signup] Error:', err);
    return res.status(500).json({ error: 'Failed to create account.', code: 'SIGNUP_FAILED' });
  }
});

app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body || {};
    const cleanEmail = String(email || '').trim().toLowerCase();

    if (!isValidEmail(cleanEmail) || !password) {
      return res.status(400).json({
        error: 'Please enter a valid email address and password.',
        code: 'VALIDATION_ERROR',
      });
    }

    const userRow = db.prepare('SELECT * FROM users WHERE email = ?').get(cleanEmail);
    if (!userRow || !verifyPassword(password, userRow.password_hash)) {
      return res.status(401).json({
        error: 'Incorrect email or password. Please check your credentials and try again.',
        code: 'INVALID_CREDENTIALS',
      });
    }

    const updatedUser = recordUserLogin(req, userRow, 'login');
    const { rawToken } = createSessionForUser(userRow.id);
    setSessionCookie(req, res, rawToken);

    return res.json({ user: mapPublicUser(updatedUser) });
  } catch (err) {
    console.error('[/api/auth/login] Error:', err);
    return res.status(500).json({ error: 'Login failed.', code: 'LOGIN_FAILED' });
  }
});

app.post('/api/auth/logout', (req, res) => {
  try {
    const sessionData = getSessionUserFromRequest(req);
    if (sessionData?.tokenHash) {
      db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(sessionData.tokenHash);
    }
    clearSessionCookie(req, res);
    return res.json({ ok: true });
  } catch (err) {
    console.error('[/api/auth/logout] Error:', err);
    clearSessionCookie(req, res);
    return res.json({ ok: true });
  }
});

app.patch('/api/auth/profile', requireAuth, (req, res) => {
  try {
    const { fullName, roleTitle, companyName } = req.body || {};
    const cleanName = String(fullName || '').trim();
    if (!cleanName) {
      return res.status(400).json({ error: 'Full name cannot be empty.', code: 'VALIDATION_ERROR' });
    }

    db.prepare(
      `UPDATE users
       SET full_name = ?,
           role_title = ?,
           company_name = ?,
           updated_at = datetime('now')
       WHERE id = ?`
    ).run(cleanName, String(roleTitle || '').trim(), String(companyName || '').trim(), req.user.id);

    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    return res.json({ user: mapPublicUser(updated) });
  } catch (err) {
    console.error('[/api/auth/profile] Error:', err);
    return res.status(500).json({ error: 'Failed to update profile.', code: 'PROFILE_UPDATE_FAILED' });
  }
});

app.post('/api/auth/password', requireAuth, (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        error: 'Current password and new password are required.',
        code: 'VALIDATION_ERROR',
      });
    }

    if (!validatePasswordStrength(newPassword)) {
      return res.status(400).json({
        error: 'New password must be at least 8 characters and include uppercase, lowercase, and a number.',
        code: 'WEAK_PASSWORD',
      });
    }

    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    if (!userRow || !verifyPassword(currentPassword, userRow.password_hash)) {
      return res.status(401).json({
        error: 'Current password is incorrect.',
        code: 'INVALID_CREDENTIALS',
      });
    }

    const nextHash = hashPassword(newPassword);
    db.prepare(
      `UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?`
    ).run(nextHash, req.user.id);

    return res.json({ ok: true });
  } catch (err) {
    console.error('[/api/auth/password] Error:', err);
    return res.status(500).json({ error: 'Failed to update password.', code: 'PASSWORD_UPDATE_FAILED' });
  }
});

// ============================================================================
// User-Scoped Project Briefs CRUD Routes
// ============================================================================

app.get('/api/briefs', requireAuth, (req, res) => {
  try {
    const search = String(req.query.search || '').trim();
    const status = String(req.query.status || 'all').trim();

    let sql = 'SELECT * FROM project_briefs WHERE user_id = ?';
    const params = [req.user.id];

    if (status === 'ready') {
      sql += ' AND is_ready = 1';
    } else if (status === 'pending') {
      sql += ' AND is_ready = 0';
    }

    if (search) {
      const likeTerm = `%${search}%`;
      sql += ' AND (project_name LIKE ? OR project_type LIKE ? OR original_request LIKE ?)';
      params.push(likeTerm, likeTerm, likeTerm);
    }

    sql += ' ORDER BY updated_at DESC, id DESC';

    const rows = db.prepare(sql).all(...params);
    return res.json({ briefs: rows.map(mapBriefRow) });
  } catch (err) {
    console.error('[GET /api/briefs] Error:', err);
    return res.status(500).json({ error: 'Failed to load project briefs.', code: 'DB_ERROR' });
  }
});

app.post('/api/briefs', requireAuth, (req, res) => {
  try {
    const { analysis } = req.body || {};
    if (!analysis || typeof analysis !== 'object') {
      return res.status(400).json({ error: 'Analysis payload is required.', code: 'VALIDATION_ERROR' });
    }

    const overview = analysis.projectOverview || {};
    const projectName = String(overview.projectName || 'To be confirmed');
    const projectType = String(overview.projectType || 'To be confirmed');
    const originalRequest = String(analysis.originalRequest || '');
    const isReady = analysis.readinessAssessment?.readyToBegin ? 1 : 0;

    const insertResult = db
      .prepare(
        `INSERT INTO project_briefs (user_id, project_name, project_type, original_request, analysis_json, is_ready)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(req.user.id, projectName, projectType, originalRequest, JSON.stringify(analysis), isReady);

    db.prepare(
      `UPDATE users SET total_analyses_count = total_analyses_count + 1, updated_at = datetime('now') WHERE id = ?`
    ).run(req.user.id);

    const createdRow = db
      .prepare('SELECT * FROM project_briefs WHERE id = ? AND user_id = ?')
      .get(Number(insertResult.lastInsertRowid), req.user.id);
    const userRow = db
      .prepare('SELECT total_analyses_count FROM users WHERE id = ?')
      .get(req.user.id);

    return res.status(201).json({
      brief: mapBriefRow(createdRow),
      totalAnalysesCount: Number(userRow?.total_analyses_count || 0),
    });
  } catch (err) {
    console.error('[POST /api/briefs] Error:', err);
    return res.status(500).json({ error: 'Failed to save project brief.', code: 'DB_ERROR' });
  }
});

app.put('/api/briefs/:id', requireAuth, (req, res) => {
  try {
    const briefId = Number(req.params.id);
    const { analysis } = req.body || {};
    if (!Number.isInteger(briefId) || briefId <= 0 || !analysis || typeof analysis !== 'object') {
      return res.status(400).json({ error: 'Valid brief ID and analysis payload are required.', code: 'VALIDATION_ERROR' });
    }

    const overview = analysis.projectOverview || {};
    const projectName = String(overview.projectName || 'To be confirmed');
    const projectType = String(overview.projectType || 'To be confirmed');
    const originalRequest = String(analysis.originalRequest || '');
    const isReady = analysis.readinessAssessment?.readyToBegin ? 1 : 0;

    const updateResult = db
      .prepare(
        `UPDATE project_briefs
         SET project_name = ?,
             project_type = ?,
             original_request = ?,
             analysis_json = ?,
             is_ready = ?,
             updated_at = datetime('now')
         WHERE id = ? AND user_id = ?`
      )
      .run(projectName, projectType, originalRequest, JSON.stringify(analysis), isReady, briefId, req.user.id);

    if (updateResult.changes === 0) {
      return res.status(404).json({ error: 'Project brief not found.', code: 'NOT_FOUND' });
    }

    const updatedRow = db
      .prepare('SELECT * FROM project_briefs WHERE id = ? AND user_id = ?')
      .get(briefId, req.user.id);

    return res.json({ brief: mapBriefRow(updatedRow) });
  } catch (err) {
    console.error('[PUT /api/briefs/:id] Error:', err);
    return res.status(500).json({ error: 'Failed to update project brief.', code: 'DB_ERROR' });
  }
});

app.delete('/api/briefs/:id', requireAuth, (req, res) => {
  try {
    const briefId = Number(req.params.id);
    if (!Number.isInteger(briefId) || briefId <= 0) {
      return res.status(400).json({ error: 'Valid brief ID is required.', code: 'VALIDATION_ERROR' });
    }

    const result = db
      .prepare('DELETE FROM project_briefs WHERE id = ? AND user_id = ?')
      .run(briefId, req.user.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Project brief not found.', code: 'NOT_FOUND' });
    }

    return res.json({ ok: true });
  } catch (err) {
    console.error('[DELETE /api/briefs/:id] Error:', err);
    return res.status(500).json({ error: 'Failed to delete project brief.', code: 'DB_ERROR' });
  }
});

// ============================================================================
// Gemini AI Analysis Routes (Protected)
// ============================================================================

app.post('/api/analyze', requireAuth, async (req, res) => {
  try {
    const { clientRequest } = req.body || {};
    if (typeof clientRequest !== 'string' || !clientRequest.trim()) {
      return res.status(400).json({
        error: 'Client request cannot be empty. Please paste a project request before analysing.',
        code: 'EMPTY_INPUT',
      });
    }

    const analysis = await analyzeClientRequest(clientRequest.trim());
    return res.json({ analysis });
  } catch (err) {
    console.error('[/api/analyze] Error:', err);
    return handleApiError(err, res);
  }
});

app.post('/api/update-analysis', requireAuth, async (req, res) => {
  try {
    const { originalRequest, newInformation, resolvedItems, existingChecklist } = req.body || {};

    if (typeof originalRequest !== 'string' || !originalRequest.trim()) {
      return res.status(400).json({
        error: 'Original client request is required to update the analysis.',
        code: 'MISSING_ORIGINAL_REQUEST',
      });
    }

    const hasNewInfo = typeof newInformation === 'string' && newInformation.trim().length > 0;
    const hasResolved = Array.isArray(resolvedItems) && resolvedItems.length > 0;

    if (!hasNewInfo && !hasResolved) {
      return res.status(400).json({
        error: 'Please provide new requirements or clarifications before updating the analysis.',
        code: 'EMPTY_UPDATE',
      });
    }

    const analysis = await updateAnalysisWithClarifications({
      originalRequest: originalRequest.trim(),
      newInformation: hasNewInfo ? newInformation.trim() : '',
      resolvedItems: hasResolved ? resolvedItems : [],
      existingChecklist: Array.isArray(existingChecklist) ? existingChecklist : [],
    });

    return res.json({ analysis });
  } catch (err) {
    console.error('[/api/update-analysis] Error:', err);
    return handleApiError(err, res);
  }
});

function extractCleanErrorMessage(rawMessage) {
  const raw = String(rawMessage || 'An unexpected error occurred while analysing the request.');
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.error?.message) return String(parsed.error.message);
  } catch {
    // Not raw JSON
  }
  return raw;
}

function handleApiError(err, res) {
  if (err.code === 'MISSING_API_KEY') {
    return res.status(500).json({
      error: err.message,
      code: 'MISSING_API_KEY',
    });
  }

  const msg = extractCleanErrorMessage(err?.message);
  const lower = msg.toLowerCase();

  if (lower.includes('api key not valid') || lower.includes('api_key_invalid') || err?.status === 401 || err?.status === 403) {
    return res.status(401).json({
      error: 'Your Gemini API key appears invalid or lacks permission. Please verify GEMINI_API_KEY in your .env file.',
      code: 'INVALID_API_KEY',
    });
  }

  if (err?.status === 503 || lower.includes('high demand') || lower.includes('unavailable') || lower.includes('overloaded')) {
    return res.status(503).json({
      error: 'Gemini AI is temporarily experiencing high demand across fallback models. Please wait a few seconds and try clicking Analyse Project again.',
      code: 'MODEL_UNAVAILABLE',
    });
  }

  if (lower.includes('quota') || lower.includes('rate limit') || err?.status === 429) {
    return res.status(429).json({
      error: 'Gemini API rate limit or quota exceeded. Please wait a moment and try again.',
      code: 'RATE_LIMITED',
    });
  }

  return res.status(500).json({
    error: msg,
    code: 'AI_ANALYSIS_FAILED',
  });
}

// Serve built frontend in production if dist/ exists
const distPath = path.resolve(__dirname, '..', 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`BriefReady API server running on http://localhost:${PORT}`);
  if (!isApiKeyConfigured()) {
    console.warn('WARNING: GEMINI_API_KEY is not configured in .env. Analysis requests will return MISSING_API_KEY.');
  }
});
