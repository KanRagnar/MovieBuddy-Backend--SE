import test from 'ava';
import got from 'got';
import app from '../app.js';

let server;
let client;

test.before(async () => { // Start the server and create a test client before running tests
  server = await new Promise((resolve) => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));// Listen on a random available port , and configure port dynamically for the test client
  });
  client = got.extend({
    prefixUrl: `http://127.0.0.1:${server.address().port}`, 
    throwHttpErrors: false,
    responseType: 'json'
  });
});

test.after.always(async () => {
  if (server) await new Promise((resolve) => server.close(resolve)); // Close the server after all tests have run
});

test('sets security headers and rate-limits repeated login attempts', async (t) => {
  const health = await client.get('health');// Check the health endpoint for security headers. only health ??
  t.is(health.headers['x-content-type-options'], 'nosniff'); // Ensure the X-Content-Type-Options header is set to 'nosniff'

  let finalResponse;
  for (let attempt = 0; attempt < 11; attempt += 1) {// Make 11 login attempts to trigger rate limiting
    finalResponse = await client.post('user/login', { json: {} });
  }
  t.is(finalResponse.statusCode, 429);
});
