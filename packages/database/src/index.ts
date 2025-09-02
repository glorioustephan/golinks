import * as path from 'path';
import * as fs from 'fs';
import * as dotenv from 'dotenv';
import initSqlJs, { Database as SQLDatabase, SqlJsStatic } from 'sql.js';

// Load environment variables
dotenv.config();

// Internal module state
let SQL: SqlJsStatic | null = null;
let db: SQLDatabase | null = null;

// Resolve database path
const rawDbPath = process.env.DATABASE_URL;
const packageRoot = path.resolve(__dirname, '..');
const defaultDbPath = path.resolve(packageRoot, 'data/golinks.db');
const dbPath = rawDbPath
  ? (path.isAbsolute(rawDbPath) ? rawDbPath : path.resolve(packageRoot, rawDbPath))
  : defaultDbPath;

// Ensure data directory exists
const dataDir = path.dirname(dbPath);
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

// Initialize SQL.js and open/create the database
async function ensureDb(): Promise<SQLDatabase> {
  if (db) return db;

  if (!SQL) {
    SQL = await initSqlJs({
      // Ensure Node can locate the wasm file even under pnpm
      locateFile: (file: string) => require.resolve(`sql.js/dist/${file}`),
    });
  }

  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    db = new SQL.Database(new Uint8Array(fileBuffer));
  } else {
    db = new SQL.Database();
  }

  // Enable foreign keys and ensure schema exists
  db.exec('PRAGMA foreign_keys = ON;');
  const schema = `
    CREATE TABLE IF NOT EXISTS links (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      url TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      created_by TEXT DEFAULT 'system',
      is_active INTEGER DEFAULT 1,
      segment_template TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_links_name ON links(name);
  `;
  db.exec(schema);
  // Best-effort migration for existing databases that predate segment_template
  try {
    db.exec("ALTER TABLE links ADD COLUMN segment_template TEXT;");
  } catch {
    // Column likely already exists; ignore
  }
  persist();

  return db;
}

// Persist the in-memory DB to disk
function persist() {
  if (!db) return;
  const data = db.export();
  fs.writeFileSync(dbPath, Buffer.from(data));
}

// Helper to bind parameters to a prepared statement
function bindParams(stmt: any, params: any[]) {
  if (!params || params.length === 0) return;
  stmt.bind(params);
}

// Public API compatible with previous consumers
export async function run(sql: string, params: any[] = []): Promise<{ lastID: number; changes: number }> {
  const database = await ensureDb();
  const upper = sql.trim().toUpperCase();
  const isSelect = upper.startsWith('SELECT');

  if (isSelect) {
    throw new Error('run() should not be used for SELECT queries');
  }

  const stmt = database.prepare(sql);
  try {
    bindParams(stmt, params);
    // Step through all result rows (for statements that might return rows)
    while (stmt.step()) {
      // no-op
    }
  } finally {
    stmt.free();
  }

  // Persist changes
  const changes = database.getRowsModified();
  let lastID = 0;
  try {
    const res = database.exec('SELECT last_insert_rowid() AS id;');
    if (res && res[0] && res[0].values && res[0].values[0]) {
      lastID = Number(res[0].values[0][0]) || 0;
    }
  } catch {
    // ignore
  }

  persist();
  return { lastID, changes };
}

export async function get<T = any>(sql: string, params: any[] = []): Promise<T | undefined> {
  const database = await ensureDb();
  const stmt = database.prepare(sql);
  try {
    bindParams(stmt, params);
    if (stmt.step()) {
      const row = stmt.getAsObject();
      return row as unknown as T;
    }
    return undefined;
  } finally {
    stmt.free();
  }
}

export async function all<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const database = await ensureDb();
  const stmt = database.prepare(sql);
  const rows: T[] = [] as T[];
  try {
    bindParams(stmt, params);
    while (stmt.step()) {
      rows.push(stmt.getAsObject() as unknown as T);
    }
    return rows;
  } finally {
    stmt.free();
  }
}

// Optional close (not strictly needed with sql.js, kept for symmetry)
export async function close(): Promise<void> {
  if (!db) return;
  persist();
  db.close();
  db = null;
}
