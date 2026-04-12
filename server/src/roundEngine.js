import db from './db.js';

const ENTRY_COST = 1.1;

const payoutForWinnerCount = (k) => {
  if (k === 1) return 1000;
  if (k === 2) return 200;
  if (k === 3) return 120;
  return ENTRY_COST;
};

export const getOpenRound = () => {
  return db.prepare("SELECT * FROM rounds WHERE status='open' ORDER BY id DESC LIMIT 1").get();
};

export const runRound = () => {
  const round = getOpenRound();
  if (!round) throw new Error('No open round found');

  const winningFirst = Math.floor(Math.random() * 20) + 1;
  const winningSecond = Math.floor(Math.random() * 20) + 1;

  const entries = db.prepare('SELECT * FROM entries WHERE round_id = ?').all(round.id);
  const winners = entries.filter((entry) => entry.first_number === winningFirst && entry.second_number === winningSecond);
  const k = winners.length;

  const markRoundClosed = db.prepare(`
    UPDATE rounds
    SET status='closed', winning_first=?, winning_second=?, closed_at=CURRENT_TIMESTAMP
    WHERE id=?
  `);
  markRoundClosed.run(winningFirst, winningSecond, round.id);

  if (k > 0) {
    const payout = payoutForWinnerCount(k);
    const updateEntry = db.prepare('UPDATE entries SET payout=? WHERE id=?');
    const updateUser = db.prepare('UPDATE users SET balance = balance + ? WHERE id = ?');

    const tx = db.transaction(() => {
      winners.forEach((winner) => {
        updateEntry.run(payout, winner.id);
        updateUser.run(payout, winner.user_id);
      });
    });

    tx();
  }

  const newRound = db.prepare('INSERT INTO rounds (status) VALUES (\'open\')').run();

  return {
    roundId: round.id,
    winningPair: [winningFirst, winningSecond],
    winnerCount: k,
    nextRoundId: newRound.lastInsertRowid
  };
};

export const getRoundResults = (roundId, userId) => {
  const round = db.prepare('SELECT * FROM rounds WHERE id=?').get(roundId);
  if (!round || round.status !== 'closed') return null;

  const winners = db.prepare(`
    SELECT u.username, e.payout, e.first_number, e.second_number
    FROM entries e
    JOIN users u ON u.id = e.user_id
    WHERE e.round_id=? AND e.first_number = ? AND e.second_number = ?
  `).all(round.id, round.winning_first, round.winning_second);

  const userEntry = db.prepare(
    'SELECT first_number, second_number, payout FROM entries WHERE round_id=? AND user_id=? LIMIT 1'
  ).get(round.id, userId);

  return {
    roundId: round.id,
    winningPair: [round.winning_first, round.winning_second],
    winners,
    userEntry,
    winnerCount: winners.length
  };
};

export { ENTRY_COST };
