// SQLite 存储层 — 工具目录
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', '..', 'data', 'tools.db');
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS tools (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    url TEXT NOT NULL,
    description TEXT DEFAULT '',
    author TEXT NOT NULL,
    dev_time TEXT DEFAULT '',
    category TEXT DEFAULT 'other' CHECK(category IN ('cli','web','mcp','lib','other')),
    tags TEXT DEFAULT '[]',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_tools_category ON tools(category);
  CREATE INDEX IF NOT EXISTS idx_tools_author ON tools(author);
  CREATE INDEX IF NOT EXISTS idx_tools_created ON tools(created_at);
`);

console.log(`[DB] SQLite connected: ${DB_PATH}`);

function _parseJson(val, fallback) {
  if (!val) return fallback;
  try { return JSON.parse(val); } catch { return fallback; }
}

const store = {
  insertTool(record) {
    const stmt = db.prepare(`
      INSERT INTO tools (id, name, url, description, author, dev_time, category, tags, created_at, updated_at)
      VALUES (@id, @name, @url, @description, @author, @devTime, @category, @tags, @createdAt, @updatedAt)
    `);
    stmt.run({
      id: record.id,
      name: record.name,
      url: record.url,
      description: record.description || '',
      author: record.author,
      devTime: record.devTime || '',
      category: record.category || 'other',
      tags: JSON.stringify(record.tags || []),
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
    return record;
  },

  getTool(id) {
    const row = db.prepare('SELECT * FROM tools WHERE id = ?').get(id);
    if (!row) return null;
    return { ...row, tags: _parseJson(row.tags, []) };
  },

  getToolByUrl(url) {
    const row = db.prepare('SELECT * FROM tools WHERE url = ?').get(url);
    if (!row) return null;
    return { ...row, tags: _parseJson(row.tags, []) };
  },

  listTools({ search, category, author, page = 1, limit = 20 } = {}) {
    const conditions = [];
    const params = [];
    if (category) { conditions.push('category = ?'); params.push(category); }
    if (author) { conditions.push('author = ?'); params.push(author); }
    if (search) {
      conditions.push('(name LIKE ? OR description LIKE ? OR author LIKE ?)');
      const q = `%${search}%`;
      params.push(q, q, q);
    }
    const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

    const total = db.prepare(`SELECT COUNT(*) as c FROM tools ${where}`).get(...params).c;
    const offset = (page - 1) * limit;
    const rows = db.prepare(
      `SELECT * FROM tools ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`
    ).all(...params, limit, offset);

    return {
      success: true,
      data: rows.map(r => ({ ...r, tags: _parseJson(r.tags, []) })),
      total, page, limit,
    };
  },

  getStats() {
    const total = db.prepare('SELECT COUNT(*) as c FROM tools').get().c;
    const byCategory = {};
    const catRows = db.prepare('SELECT category, COUNT(*) as c FROM tools GROUP BY category').all();
    catRows.forEach(r => { byCategory[r.category] = r.c; });
    const topAuthors = db.prepare('SELECT author, COUNT(*) as count FROM tools GROUP BY author ORDER BY count DESC LIMIT 10').all();
    const recent = db.prepare('SELECT name, author, category, created_at FROM tools ORDER BY created_at DESC LIMIT 8').all();
    return { total, byCategory, topAuthors, recent };
  },

  deleteTool(id) {
    db.prepare('DELETE FROM tools WHERE id = ?').run(id);
  },

  close() { db.close(); },
};

module.exports = store;
