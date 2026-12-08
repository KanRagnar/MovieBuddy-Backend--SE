import test from 'ava';
import { startServer } from '../server.js';

test('rejects an invalid port before attempting startup', async (t) => {
  const originalPort = process.env.PORT;
  process.env.PORT = '70000';

  try {
    await t.throwsAsync(startServer(), {
      message: 'PORT must be an integer between 1 and 65535'
    });
  } finally {
    if (originalPort === undefined) delete process.env.PORT;
    else process.env.PORT = originalPort;
  }
});
