import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { AppError } from './validators.js';

const scrypt = promisify(scryptCallback);
const KEY_LENGTH = 64;

export const hashPassword = async (password) => {
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    throw new AppError('Password must be between 8 and 128 characters', 400);
  }
  const salt = randomBytes(16).toString('hex');
  const derivedKey = await scrypt(password, salt, KEY_LENGTH);
  return `scrypt$${salt}$${derivedKey.toString('hex')}`;
};

export const comparePassword = async (password, passwordHash) => {
  if (typeof password !== 'string' || typeof passwordHash !== 'string') return false;
  const [algorithm, salt, storedKey] = passwordHash.split('$');
  if (algorithm !== 'scrypt' || !salt || !storedKey) return false;

  const storedBuffer = Buffer.from(storedKey, 'hex');
  if (storedBuffer.length !== KEY_LENGTH) return false;
  const candidate = await scrypt(password, salt, KEY_LENGTH);
  return timingSafeEqual(candidate, storedBuffer);
};
