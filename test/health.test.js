import test from 'ava';
import got from 'got';
import app from '../app.js';

let server;
let client;

// Start the server and create a test client before running tests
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

// Close the server after all tests have run
test.after.always(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
});

//happy path: Test that the server sets liveness and readiness endpoints correctly.
test('exposes liveness and readiness endpoints', async (t) => {
  const live = await client.get('health');
  t.is(live.statusCode, 200);
  t.is(live.body.data.status, 'UP');

  const ready = await client.get('ready');
  t.is(ready.statusCode, 200);
  t.is(ready.body.data.status, 'READY');

//unhappy path:  simulate database unavailability and check readiness endpoint returns 503
  const originalMongoUri = process.env.MONGODB_URI;
  process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/unavailable';
  const notReady = await client.get('ready');
  t.is(notReady.statusCode, 503);
  if (originalMongoUri === undefined) delete process.env.MONGODB_URI;
  else process.env.MONGODB_URI = originalMongoUri;
});
// unhappy path:returns client errors for malformed JSON 
test('returns client errors for malformed JSON and missing routes', async (t) => {
  const malformedJson = await client.post('user', {
    body: '{"userId":',
    headers: { 'content-type': 'application/json' }
  });
  t.is(malformedJson.statusCode, 400);

  //unhappy path:  missing route --> 404
  const missingRoute = await client.get('not-a-route');
  t.is(missingRoute.statusCode, 404);
  t.false(missingRoute.body.success);
});
