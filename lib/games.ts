import { secureFloat, secureInt } from '@/lib/crypto';

const SUITS = ['♠', '♥', '♦', '♣'];
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

export type PlayInput = {
  game: 'blackjack' | 'roulette' | 'slots' | 'coinflip';
  bet: number;
  payload: Record<string, unknown>;
};

export type PlayResult = {
  payout: number;
  net: number;
  outcome: 'win' | 'loss' | 'push';
  details: string;
};

function cardValue(rank: string) {
  if (['J', 'Q', 'K'].includes(rank)) return 10;
  if (rank === 'A') return 11;
  return Number(rank);
}

function handValue(hand: string[]) {
  let total = 0;
  let aces = 0;

  for (const card of hand) {
    const rank = card.slice(0, -1);
    total += cardValue(rank);
    if (rank === 'A') aces += 1;
  }

  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }

  return total;
}

function shuffledDeck() {
  const deck: string[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push(`${rank}${suit}`);
    }
  }

  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = secureInt(i + 1);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function playBlackjack(bet: number, payload: Record<string, unknown>): PlayResult {
  const deck = shuffledDeck();
  const playerHand = [deck.pop()!, deck.pop()!];
  const dealerHand = [deck.pop()!, deck.pop()!];
  const actions = ((payload.actions as string[]) || []).slice(0, 3);

  for (const action of actions) {
    if (action === 'hit' && handValue(playerHand) < 21) {
      playerHand.push(deck.pop()!);
    }
    if (action === 'double' && handValue(playerHand) <= 11) {
      playerHand.push(deck.pop()!);
      bet *= 2;
      break;
    }
    if (action === 'stand') {
      break;
    }
  }

  const playerTotal = handValue(playerHand);
  if (playerTotal > 21) {
    return { payout: 0, net: -bet, outcome: 'loss', details: `Bust ${playerTotal}: ${playerHand.join(' ')}` };
  }

  while (handValue(dealerHand) < 17) {
    dealerHand.push(deck.pop()!);
  }

  const dealerTotal = handValue(dealerHand);
  const details = `Player ${playerTotal} (${playerHand.join(' ')}) vs Dealer ${dealerTotal} (${dealerHand.join(' ')})`;

  if (dealerTotal > 21 || playerTotal > dealerTotal) {
    return { payout: bet * 2, net: bet, outcome: 'win', details };
  }
  if (playerTotal === dealerTotal) {
    return { payout: bet, net: 0, outcome: 'push', details };
  }
  return { payout: 0, net: -bet, outcome: 'loss', details };
}

const RED_NUMBERS = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);

export function playRoulette(bet: number, payload: Record<string, unknown>): PlayResult {
  const spin = secureInt(37);
  const type = payload.type as 'red_black' | 'odd_even' | 'number';
  const selection = payload.selection as string | number;

  let won = false;
  let multiplier = 0;

  if (type === 'red_black' && spin !== 0) {
    const color = RED_NUMBERS.has(spin) ? 'red' : 'black';
    won = color === selection;
    multiplier = 2;
  } else if (type === 'odd_even' && spin !== 0) {
    const parity = spin % 2 === 0 ? 'even' : 'odd';
    won = parity === selection;
    multiplier = 2;
  } else if (type === 'number') {
    won = Number(selection) === spin;
    multiplier = 36;
  }

  const payout = won ? bet * multiplier : 0;
  return {
    payout,
    net: won ? payout - bet : -bet,
    outcome: won ? 'win' : 'loss',
    details: `Spin result: ${spin}`
  };
}

const SYMBOLS = ['🍒', '🍋', '🔔', '💎', '7️⃣'];
const WEIGHTS = [0.32, 0.27, 0.2, 0.14, 0.07];

function weightedSymbol() {
  const roll = secureFloat();
  let cursor = 0;
  for (let i = 0; i < SYMBOLS.length; i += 1) {
    cursor += WEIGHTS[i];
    if (roll <= cursor) return SYMBOLS[i];
  }
  return SYMBOLS[0];
}

export function playSlots(bet: number): PlayResult {
  const reels = [weightedSymbol(), weightedSymbol(), weightedSymbol(), weightedSymbol(), weightedSymbol()];
  const counts = reels.reduce<Record<string, number>>((acc, symbol) => {
    acc[symbol] = (acc[symbol] || 0) + 1;
    return acc;
  }, {});

  const bestMatch = Math.max(...Object.values(counts));
  let multiplier = 0;

  if (bestMatch === 5) multiplier = 20;
  else if (bestMatch === 4) multiplier = 8;
  else if (bestMatch === 3) multiplier = 3;

  const payout = multiplier > 0 ? bet * multiplier : 0;

  return {
    payout,
    net: payout - bet,
    outcome: payout > 0 ? 'win' : 'loss',
    details: `Reels: ${reels.join(' | ')}`
  };
}

export function playCoinFlip(bet: number, payload: Record<string, unknown>): PlayResult {
  const pick = payload.pick === 'tails' ? 'tails' : 'heads';
  const result = secureInt(2) === 0 ? 'heads' : 'tails';
  const won = pick === result;

  return {
    payout: won ? bet * 2 : 0,
    net: won ? bet : -bet,
    outcome: won ? 'win' : 'loss',
    details: `Picked ${pick}, result ${result}`
  };
}

export function runGame({ game, bet, payload }: PlayInput): PlayResult {
  switch (game) {
    case 'blackjack':
      return playBlackjack(bet, payload);
    case 'roulette':
      return playRoulette(bet, payload);
    case 'slots':
      return playSlots(bet);
    case 'coinflip':
      return playCoinFlip(bet, payload);
    default:
      throw new Error('Unsupported game');
  }
}
