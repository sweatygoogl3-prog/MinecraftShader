import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import db from './db.js';
import { authMiddleware, createToken } from './auth.js';
import { ENTRY_COST, getOpenRound, getRoundResults, runRound } from './roundEngine.js';

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_, res) => res.json({ ok: true }));

app.post('/api/auth/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ message: 'Username and password required' });

  const existing = db.prepare('SELECT id FROM users WHERE username=?').get(username);
  if (existing) return res.status(409).json({ message: 'Username already exists' });

  const hash = await bcrypt.hash(password, 10);
  const result = db.prepare('INSERT INTO users (username, password_hash, balance) VALUES (?, ?, 100)').run(username, hash);
  const user = db.prepare('SELECT id, username, balance FROM users WHERE id=?').get(result.lastInsertRowid);
  const token = createToken(user);

  res.json({ token, user });
});

app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE username=?').get(username);

  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

  const token = createToken(user);
  res.json({ token, user: { id: user.id, username: user.username, balance: user.balance } });
});

app.get('/api/auth/me', authMiddleware, (req, res) => {
  const user = db.prepare('SELECT id, username, balance FROM users WHERE id=?').get(req.user.userId);
  res.json({ user });
});

app.post('/api/store/buy', authMiddleware, (req, res) => {
  db.prepare('UPDATE users SET balance = balance + 1000 WHERE id=?').run(req.user.userId);
  const user = db.prepare('SELECT id, username, balance FROM users WHERE id=?').get(req.user.userId);
  res.json({ message: 'Purchased 1000 coins', user });
});

app.get('/api/rounds/open', authMiddleware, (req, res) => {
  const round = getOpenRound();
  const existingEntry = db
    .prepare('SELECT first_number, second_number FROM entries WHERE round_id=? AND user_id=? LIMIT 1')
    .get(round.id, req.user.userId);

  res.json({ roundId: round.id, existingEntry });
});

app.post('/api/entries', authMiddleware, (req, res) => {
  const { firstNumber, secondNumber } = req.body;
  if (![firstNumber, secondNumber].every((n) => Number.isInteger(n) && n >= 1 && n <= 20)) {
    return res.status(400).json({ message: 'Numbers must be integers 1-20' });
  }

  const user = db.prepare('SELECT id, balance FROM users WHERE id=?').get(req.user.userId);
  if (user.balance < ENTRY_COST) return res.status(400).json({ message: 'Insufficient balance' });

  const round = getOpenRound();
  const existingEntry = db.prepare('SELECT id FROM entries WHERE round_id=? AND user_id=?').get(round.id, req.user.userId);
  if (existingEntry) return res.status(409).json({ message: 'You already entered this round' });

  const tx = db.transaction(() => {
    db.prepare('UPDATE users SET balance = balance - ? WHERE id=?').run(ENTRY_COST, req.user.userId);
    db.prepare(
      'INSERT INTO entries (user_id, round_id, first_number, second_number, cost) VALUES (?, ?, ?, ?, ?)'
    ).run(req.user.userId, round.id, firstNumber, secondNumber, ENTRY_COST);
  });

  tx();

  const updatedUser = db.prepare('SELECT id, username, balance FROM users WHERE id=?').get(req.user.userId);
  res.json({ message: 'Entry submitted', roundId: round.id, user: updatedUser });
});

app.post('/api/rounds/run', authMiddleware, (req, res) => {
  const result = runRound();
  res.json(result);
});

app.get('/api/rounds/:roundId/results', authMiddleware, (req, res) => {
  const results = getRoundResults(Number(req.params.roundId), req.user.userId);
  if (!results) return res.status(404).json({ message: 'Round not found or still open' });

  const user = db.prepare('SELECT id, username, balance FROM users WHERE id=?').get(req.user.userId);
  res.json({ ...results, user });
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
