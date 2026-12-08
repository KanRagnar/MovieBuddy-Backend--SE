import { createHash, randomBytes } from 'node:crypto';
import Session from '../models/Session.js';
import { getDbStatus } from '../config/database.js';

const sessionStore = new Map();
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

const hashToken = (token) => createHash('sha256').update(token).digest('hex');

export const createSession = async ({ id, userId }) => {
  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);
  const session = {
    tokenHash: hashToken(token),
    userId: id,
    username: userId,
    expiresAt
  };

  if (getDbStatus()) {
    await Session.create(session);
  } else {
    sessionStore.set(session.tokenHash, session);
  }

  return { token, expiresAt: expiresAt.toISOString() };
};

export const getSession = async (token) => {
  const tokenHash = hashToken(token);
  let session;

  if (getDbStatus()) {
    session = await Session.findOne({ tokenHash }).lean();
  } else {
    session = sessionStore.get(tokenHash);
  }

  if (!session) return null;
  if (session.expiresAt <= new Date()) {
    if (getDbStatus()) {
      await Session.deleteOne({ tokenHash });
    } else {
      sessionStore.delete(tokenHash);
    }
    return null;
  }

  return { id: session.userId, userId: session.username };
};

export const revokeSession = async (token) => {
  const tokenHash = hashToken(token);
  if (getDbStatus()) {
    await Session.deleteOne({ tokenHash });
  } else {
    sessionStore.delete(tokenHash);
  }
};

export const revokeUserSessions = async (userId) => {
  if (getDbStatus()) {
    await Session.deleteMany({ userId });
    return;
  }
  for (const [tokenHash, session] of sessionStore) {
    if (session.userId === userId) sessionStore.delete(tokenHash);
  }
};
