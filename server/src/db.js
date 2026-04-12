import Database from 'better-sqlite3';

const db = new Database('casino.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    balance REAL NOT NULL DEFAULT 100,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS rounds (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    status TEXT NOT NULL DEFAULT 'open',
    winning_first INTEGER,
    winning_second INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    closed_at DATETIME
  );

  CREATE TABLE IF NOT EXISTS entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    round_id INTEGER NOT NULL,
    first_number INTEGER NOT NULL,
    second_number INTEGER NOT NULL,
    cost REAL NOT NULL,
    payout REAL NOT NULL DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (round_id) REFERENCES rounds(id)
  );
`);

const openRound = db.prepare("SELECT id FROM rounds WHERE status = 'open' ORDER BY id DESC LIMIT 1").get();
if (!openRound) {
  db.prepare('INSERT INTO rounds (status) VALUES (\'open\')').run();
}

export default db;
