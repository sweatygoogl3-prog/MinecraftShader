import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

export type User = {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  credits: number;
  wins: number;
  losses: number;
  createdAt: string;
};

export type Transaction = {
  id: string;
  userId: string;
  amount: number;
  type: 'credit' | 'debit';
  reason: string;
  balance: number;
  createdAt: string;
};

export type GameResult = {
  id: string;
  userId: string;
  game: string;
  bet: number;
  payout: number;
  net: number;
  outcome: string;
  details: string;
  createdAt: string;
};

type Db = {
  users: User[];
  transactions: Transaction[];
  gameResults: GameResult[];
};

const file = path.join(process.cwd(), 'data.json');

function load(): Db {
  if (!fs.existsSync(file)) {
    const initial: Db = { users: [], transactions: [], gameResults: [] };
    fs.writeFileSync(file, JSON.stringify(initial, null, 2));
    return initial;
  }
  return JSON.parse(fs.readFileSync(file, 'utf8')) as Db;
}

function save(db: Db) {
  fs.writeFileSync(file, JSON.stringify(db, null, 2));
}

const id = () => crypto.randomUUID();
const now = () => new Date().toISOString();

export const db = {
  findUserById(userId: string) {
    return load().users.find((u) => u.id === userId) ?? null;
  },
  findUserByEmail(email: string) {
    return load().users.find((u) => u.email === email) ?? null;
  },
  findByUsername(username: string) {
    return load().users.find((u) => u.username === username) ?? null;
  },
  createUser(input: Omit<User, 'id' | 'createdAt' | 'wins' | 'losses' | 'credits'>) {
    const data = load();
    const user: User = {
      id: id(),
      username: input.username,
      email: input.email,
      passwordHash: input.passwordHash,
      credits: 1000,
      wins: 0,
      losses: 0,
      createdAt: now()
    };
    data.users.push(user);
    save(data);
    return user;
  },
  updateUser(userId: string, updater: (u: User) => User) {
    const data = load();
    const idx = data.users.findIndex((u) => u.id === userId);
    if (idx < 0) return null;
    data.users[idx] = updater(data.users[idx]);
    save(data);
    return data.users[idx];
  },
  addTransaction(input: Omit<Transaction, 'id' | 'createdAt'>) {
    const data = load();
    data.transactions.push({ ...input, id: id(), createdAt: now() });
    save(data);
  },
  addGameResult(input: Omit<GameResult, 'id' | 'createdAt'>) {
    const data = load();
    data.gameResults.push({ ...input, id: id(), createdAt: now() });
    save(data);
  },
  history(userId: string) {
    const data = load();
    return {
      games: data.gameResults.filter((g) => g.userId === userId).slice(-20).reverse(),
      transactions: data.transactions.filter((t) => t.userId === userId).slice(-20).reverse()
    };
  },
  leaderboard() {
    return load()
      .users.map((u) => ({ username: u.username, credits: u.credits, wins: u.wins, losses: u.losses }))
      .sort((a, b) => b.credits - a.credits)
      .slice(0, 10);
  }
};
