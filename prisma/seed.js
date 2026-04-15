const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');

const file = path.join(process.cwd(), 'data.json');

async function main() {
  const db = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8'))
    : { users: [], transactions: [], gameResults: [] };

  if (db.users.find((u) => u.email === 'demo@casinolounge.local')) {
    console.log('Demo user already exists');
    return;
  }

  const id = crypto.randomUUID();
  const passwordHash = await bcrypt.hash('demo12345', 12);
  db.users.push({
    id,
    username: 'DemoPlayer',
    email: 'demo@casinolounge.local',
    passwordHash,
    credits: 5000,
    wins: 12,
    losses: 8,
    createdAt: new Date().toISOString()
  });

  db.transactions.push({
    id: crypto.randomUUID(),
    userId: id,
    amount: 5000,
    type: 'credit',
    reason: 'Demo seed balance',
    balance: 5000,
    createdAt: new Date().toISOString()
  });

  fs.writeFileSync(file, JSON.stringify(db, null, 2));
  console.log('Seed complete. Demo login: demo@casinolounge.local / demo12345');
}

main();
