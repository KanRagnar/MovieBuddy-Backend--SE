import http from 'node:http';
import test from 'ava';
import got from 'got';
import app from '../app.js';

const it = test.serial;

let server;
let client;

test.before(async () => {
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  client = got.extend({
    prefixUrl: `http://127.0.0.1:${port}`,
    throwHttpErrors: false,
    responseType: 'json'
  });
});

test.after.always(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

it('GET /user returns list without exposing password', async (t) => {
  const res = await client.get('user');

  t.is(res.statusCode, 200);
  t.true(res.body.success);
  t.true(Array.isArray(res.body.data));
  t.true(res.body.data.length >= 3);
  t.is(res.body.data[0].password, undefined);
});

it('GET /user/:userId returns user or 400/404', async (t) => {
  const okRes = await client.get('user/1');
  t.is(okRes.statusCode, 200);
  t.is(okRes.body.data.id, 1);

  const notFoundRes = await client.get('user/9999');
  t.is(notFoundRes.statusCode, 404);

  const badIdRes = await client.get('user/abc');
  t.is(badIdRes.statusCode, 400);
});

it('GET /user/login and GET /user/logout cover success, 400, and 401', async (t) => {
  const missingCreds = await client.get('user/login');
  t.is(missingCreds.statusCode, 400);

  const wrongCreds = await client.get('user/login', {
    searchParams: { username: 'sampleuser', password: 'wrongpassword' }
  });
  t.is(wrongCreds.statusCode, 401);

  const okLogin = await client.get('user/login', {
    searchParams: { username: 'sampleuser', password: 'samplepassword' }
  });
  t.is(okLogin.statusCode, 200);
  t.truthy(okLogin.body.data.token);

  const logout = await client.get('user/logout');
  t.is(logout.statusCode, 200);
  t.deepEqual(logout.body.data, { loggedOut: true });
});

it('POST /user creates user with defaults or full payload, rejects invalid or duplicate userId', async (t) => {
  const invalidAge = await client.post('user', {
    json: { userId: 'minor_user', name: 'Minor', age: 16 }
  });
  t.is(invalidAge.statusCode, 400);

  const minimalCreated = await client.post('user', {
    json: { userId: 'minimal_member', name: 'Minimal Member', age: 21 }
  });
  t.is(minimalCreated.statusCode, 201);
  t.is(minimalCreated.body.data.userId, 'minimal_member');
  t.true(Array.isArray(minimalCreated.body.data.favoriteMovies));
  t.is(minimalCreated.body.data.favoriteMovies.length, 0);

  const created = await client.post('user', {
    json: { userId: 'test_member', name: 'Test Member', age: 24, favoriteMovies: [1] }
  });
  t.is(created.statusCode, 201);
  t.is(created.body.data.userId, 'test_member');
  t.is(created.body.data.favoriteMovies[0].id, 1);

  const duplicate = await client.post('user', {
    json: { userId: 'test_member', name: 'Test Member 2', age: 25 }
  });
  t.is(duplicate.statusCode, 409);
});

it('PUT /user/:userId updates profile, ignores restricted fields, and handles 404', async (t) => {
  const beforeUser = await client.get('user/3');
  const originalId = beforeUser.body.data.id;

  const updated = await client.put('user/3', {
    json: {
      id: 999,
      password: 'hackedpassword',
      name: 'Nikos Updated',
      age: 29,
      job: 'Senior Analyst'
    }
  });
  t.is(updated.statusCode, 200);
  t.is(updated.body.data.id, originalId);
  t.is(updated.body.data.name, 'Nikos Updated');
  t.is(updated.body.data.password, undefined);

  const missing = await client.put('user/9999', {
    json: { name: 'Ghost', age: 30 }
  });
  t.is(missing.statusCode, 404);
});

it('PUT /user/:userId/password and /email cover valid and invalid cases and login with new password', async (t) => {
  const badPass = await client.put('user/3/password', {
    json: { password: '123' }
  });
  t.is(badPass.statusCode, 400);

  const okPass = await client.put('user/3/password', {
    json: { password: 'newpassword123' }
  });
  t.is(okPass.statusCode, 200);

  const userRes = await client.get('user/3');
  if (userRes.statusCode === 200 && userRes.body.data?.username) {
    const loginWithNewPass = await client.get('user/login', {
      searchParams: {
        username: userRes.body.data.username,
        password: 'newpassword123'
      }
    });
    t.is(loginWithNewPass.statusCode, 200);
  }

  const badEmail = await client.put('user/3/email', {
    json: { email: 'not-an-email' }
  });
  t.is(badEmail.statusCode, 400);

  const okEmail = await client.put('user/3/email', {
    json: { email: 'nikos.new@moviebuddy.gr' }
  });
  t.is(okEmail.statusCode, 200);
});

it('POST /user/:userId/swipe covers left, right, mutual match, self-swipe, and invalid direction', async (t) => {
  const badDirection = await client.post('user/1/swipe', {
    json: { targetUserId: 2, direction: 'up' }
  });
  t.is(badDirection.statusCode, 400);

  const selfSwipe = await client.post('user/1/swipe', {
    json: { targetUserId: 1, direction: 'right' }
  });
  t.is(selfSwipe.statusCode, 400);

  const leftSwipe = await client.post('user/3/swipe', {
    json: { targetUserId: 1, direction: 'left' }
  });
  t.is(leftSwipe.statusCode, 200);
  t.is(leftSwipe.body.data.matched, false);

  const matchSwipe = await client.post('user/2/swipe', {
    json: { targetUserId: 1, direction: 'right' }
  });
  t.is(matchSwipe.statusCode, 200);
  t.is(matchSwipe.body.data.matched, true);
});

it('DELETE /user/:userId deletes existing user and returns 404 for missing', async (t) => {
  const created = await client.post('user', {
    json: { userId: 'temp_delete_user', name: 'Temp User', age: 22 }
  });
  const createdId = created.body.data.id;

  const delOk = await client.delete(`user/${createdId}`);
  t.is(delOk.statusCode, 200);

  const delMissing = await client.delete(`user/${createdId}`);
  t.is(delMissing.statusCode, 404);
});