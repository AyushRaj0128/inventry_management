import crypto from 'crypto';

export function createOrderNumber(date = new Date()) {
  const stamp = date.toISOString().slice(0, 10).replace(/-/g, '');
  return `SF-${stamp}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}
