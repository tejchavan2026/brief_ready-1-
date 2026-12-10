import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'briefready.db');

fs.mkdirSync(DATA_DIR, { recursive: true });

export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    role_title TEXT NOT NULL DEFAULT '',
    company_name TEXT NOT NULL DEFAULT '',
    total_analyses_count INTEGER NOT NULL DEFAULT 0,
    login_count INTEGER NOT NULL DEFAULT 0,
    last_login_at TEXT,
    last_login_ip TEXT NOT NULL DEFAULT '',
    last_login_user_agent TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    token_hash TEXT NOT NULL UNIQUE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_sessions_token_hash ON sessions(token_hash);
  CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);

  CREATE TABLE IF NOT EXISTS login_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT NOT NULL,
    event_type TEXT NOT NULL DEFAULT 'login',
    ip_address TEXT NOT NULL DEFAULT '',
    user_agent TEXT NOT NULL DEFAULT '',
    logged_in_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_login_history_user_time
    ON login_history(user_id, logged_in_at DESC);

  CREATE TABLE IF NOT EXISTS project_briefs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    project_name TEXT NOT NULL DEFAULT 'To be confirmed',
    project_type TEXT NOT NULL DEFAULT 'To be confirmed',
    original_request TEXT NOT NULL,
    analysis_json TEXT NOT NULL,
    is_ready INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_briefs_user_updated
    ON project_briefs(user_id, updated_at DESC);
`);

function ensureUserLoginColumns() {
  const cols = new Set(db.prepare('PRAGMA table_info(users)').all().map((c) => c.name));
  if (!cols.has('login_count')) {
    db.exec('ALTER TABLE users ADD COLUMN login_count INTEGER NOT NULL DEFAULT 0');
  }
  if (!cols.has('last_login_at')) {
    db.exec('ALTER TABLE users ADD COLUMN last_login_at TEXT');
  }
  if (!cols.has('last_login_ip')) {
    db.exec("ALTER TABLE users ADD COLUMN last_login_ip TEXT NOT NULL DEFAULT ''");
  }
  if (!cols.has('last_login_user_agent')) {
    db.exec("ALTER TABLE users ADD COLUMN last_login_user_agent TEXT NOT NULL DEFAULT ''");
  }
}

function backfillExistingUserLogins() {
  // Backfill users who logged in before login tracking columns were added
  const usersToBackfill = db
    .prepare('SELECT id, full_name, email, created_at FROM users WHERE last_login_at IS NULL')
    .all();

  for (const u of usersToBackfill) {
    const userSessions = db
      .prepare('SELECT created_at FROM sessions WHERE user_id = ? ORDER BY created_at ASC, id ASC')
      .all(u.id);

    const loginCount = userSessions.length > 0 ? userSessions.length : 1;
    const lastLoginAt =
      userSessions.length > 0 ? userSessions[userSessions.length - 1].created_at : u.created_at;

    db.prepare(
      `UPDATE users
       SET login_count = ?,
           last_login_at = ?,
           updated_at = datetime('now')
       WHERE id = ?`
    ).run(loginCount, lastLoginAt, u.id);

    const existingHistoryCount = db
      .prepare('SELECT COUNT(*) AS cnt FROM login_history WHERE user_id = ?')
      .get(u.id).cnt;

    if (existingHistoryCount === 0) {
      if (userSessions.length > 0) {
        userSessions.forEach((sess, idx) => {
          db.prepare(
            `INSERT INTO login_history (user_id, email, full_name, event_type, logged_in_at)
             VALUES (?, ?, ?, ?, ?)`
          ).run(u.id, u.email, u.full_name, idx === 0 ? 'signup' : 'login', sess.created_at);
        });
      } else {
        db.prepare(
          `INSERT INTO login_history (user_id, email, full_name, event_type, logged_in_at)
           VALUES (?, ?, ?, 'signup', ?)`
        ).run(u.id, u.email, u.full_name, u.created_at);
      }
    }
  }
}

ensureUserLoginColumns();
backfillExistingUserLogins();

export function mapPublicUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    roleTitle: row.role_title || '',
    companyName: row.company_name || '',
    totalAnalysesCount: Number(row.total_analyses_count || 0),
    loginCount: Number(row.login_count || 0),
    lastLoginAt: row.last_login_at || null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapBriefRow(row) {
  if (!row) return null;
  let analysis = {};
  try {
    analysis = JSON.parse(row.analysis_json);
  } catch {
    analysis = {};
  }
  return {
    id: row.id,
    userId: row.user_id,
    projectName: row.project_name,
    projectType: row.project_type,
    isReady: Boolean(row.is_ready),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    analysis,
  };
}
