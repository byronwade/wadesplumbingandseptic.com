CREATE TABLE IF NOT EXISTS page_views (
  key TEXT PRIMARY KEY,
  unique_views INTEGER NOT NULL DEFAULT 0,
  views INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS page_views_daily (
  key TEXT NOT NULL,
  day TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (key, day)
);
CREATE INDEX IF NOT EXISTS idx_page_views_daily_day ON page_views_daily (day);
CREATE TABLE IF NOT EXISTS tips_signups (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  source TEXT,
  path TEXT,
  created_at TEXT NOT NULL,
  payload TEXT
);
CREATE TABLE IF NOT EXISTS quote_leads (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  payload TEXT NOT NULL
);
