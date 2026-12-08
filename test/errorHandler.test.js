import test from 'ava';
import { errorHandler } from '../middleware/errorHandler.js';

test('does not expose internal error messages in production', (t) => {
  const originalNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  let statusCode;
  let body;
  const response = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(payload) {
      body = payload;
      return this;
    }
  };

  try {
    errorHandler(new Error('database connection credential'), {}, response, () => {});
    t.is(statusCode, 500);
    t.is(body.error, 'Internal Server Error');
  } finally {
    if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = originalNodeEnv;
  }
});
