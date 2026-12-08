import test from 'ava';
import got from 'got';
import app from '../app.js';

let server;
let client;

test.before(async () => {
  server = await new Promise((resolve) => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
  });
  client = got.extend({
    prefixUrl: `http://127.0.0.1:${server.address().port}`,
    throwHttpErrors: false,
    responseType: 'json'
  });
});

test.after.always(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
});

test('sets security headers and rate-limits repeated login attempts', async (t) => {
  const health = await client.get('health');
  t.is(health.headers['x-content-type-options'], 'nosniff');

  let finalResponse;
  for (let attempt = 0; attempt < 11; attempt += 1) {
    finalResponse = await client.post('user/login', { json: {} });
  }
  t.is(finalResponse.statusCode, 429);
});
