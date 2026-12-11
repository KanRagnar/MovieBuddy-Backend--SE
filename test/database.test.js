import test from 'ava';
import { connectDB, getDbStatus } from '../config/database.js';

const it = test.serial;
const originalEnvironment = {
  mongoUri: process.env.MONGODB_URI,
  nodeEnv: process.env.NODE_ENV,
  timeout: process.env.MONGODB_CONNECT_TIMEOUT_MS
};

test.after.always(() => {
  if (originalEnvironment.mongoUri === undefined) delete process.env.MONGODB_URI;
  else process.env.MONGODB_URI = originalEnvironment.mongoUri;
  if (originalEnvironment.nodeEnv === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = originalEnvironment.nodeEnv;
  if (originalEnvironment.timeout === undefined) delete process.env.MONGODB_CONNECT_TIMEOUT_MS;
  else process.env.MONGODB_CONNECT_TIMEOUT_MS = originalEnvironment.timeout;
});

it('requires MongoDB configuration in production', async (t) => {
  delete process.env.MONGODB_URI;
  process.env.NODE_ENV = 'production';

  await t.throwsAsync(connectDB(), {
    message: 'MONGODB_URI is required in production'
  });
  t.false(getDbStatus());
});

it('falls back to mock data for a failed development connection', async (t) => {
  process.env.NODE_ENV = 'development';
  process.env.MONGODB_URI = 'mongodb://127.0.0.1:1/moviebuddy';
  process.env.MONGODB_CONNECT_TIMEOUT_MS = '100';

  t.false(await connectDB());
  t.false(getDbStatus());
});
