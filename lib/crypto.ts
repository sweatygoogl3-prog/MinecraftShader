import crypto from 'crypto';

export function secureInt(maxExclusive: number) {
  if (maxExclusive <= 0) throw new Error('maxExclusive must be positive');
  return crypto.randomInt(0, maxExclusive);
}

export function secureFloat() {
  return secureInt(1_000_000) / 1_000_000;
}
