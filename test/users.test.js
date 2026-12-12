import test from 'ava';
import app from '../app.js';
import { createAuthenticatedTestClient } from './helpers.js';

const it = test.serial;

let server;
let client;
let authenticate;
let unauthenticatedClient;

test.before(async () => {
  ({ server, client, authenticate, unauthenticatedClient } = await createAuthenticatedTestClient(app));
}); // Start the server and create an authenticated test client before running tests

test.after.always(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});// Close the server after all tests have run

//happy path:  list of users--> 200
it('GET /user returns list without exposing password', async (t) => {
  const res = await client.get('user');

  t.is(res.statusCode, 200);
  t.true(res.body.success);
  t.true(Array.isArray(res.body.data));
  t.true(res.body.data.length >= 3);
  t.is(res.body.data[0].password, undefined);
  t.is(res.body.data[0].passwordHash, undefined);
});

//unhappy path:  unauthenticated access --> 401
it('rejects unauthenticated, forged, and cross-user account access', async (t) => {
  const noToken = await unauthenticatedClient.get('user');
  t.is(noToken.statusCode, 401);

//unhappy path:  spoofed userId header--> 401
  const spoofedUser = await unauthenticatedClient.get('user', {
    headers: { 'x-user-id': '1' }
  });
  t.is(spoofedUser.statusCode, 401);

  //unhappy path:  forged token --> 401
  const forgedToken = await unauthenticatedClient.get('user', {
    headers: { authorization: 'Bearer not-a-real-token' }
  });
  t.is(forgedToken.statusCode, 401);

  //unhappy path:  cross-user access --> 403
  const forbiddenUpdate = await client.put('user/3', {
    json: { name: 'Unauthorized Update' }
  });
  t.is(forbiddenUpdate.statusCode, 403);

//unhappy path:  legacy login endpoint --> 401
  const legacyLogin = await unauthenticatedClient.get('user/login', {
    searchParams: { username: 'sampleuser', password: 'samplepassword' }
  });
  t.is(legacyLogin.statusCode, 401);
});

//happy path:  hide profile and verify it is not visible to others
it('does not disclose hidden profiles to other users', async (t) => {
  const user3 = await authenticate('nikos_m', 'nikos-pass-123');
  const hideProfile = await user3.client.put('user/3', {
    json: { isVisible: false }
  });
  t.is(hideProfile.statusCode, 200);

  const hiddenProfile = await client.get('user/3');
  t.is(hiddenProfile.statusCode, 404);
  const visibleUsers = await client.get('user');
  t.false(visibleUsers.body.data.some((user) => user.id === 3));

  const restoreProfile = await user3.client.put('user/3', {
    json: { isVisible: true }
  });
  t.is(restoreProfile.statusCode, 200);
});
//unhappy path:  invalid userId format --> 400
it('GET /user/:userId returns user or 400/404', async (t) => {
  const okRes = await client.get('user/1');
  t.is(okRes.statusCode, 200);
  t.is(okRes.body.data.id, 1);

  //unhappy path:  non-existent userId --> 404
  const notFoundRes = await client.get('user/9999');
  t.is(notFoundRes.statusCode, 404);

//unhappy path:  invalid userId format --> 400
  const badIdRes = await client.get('user/abc');
  t.is(badIdRes.statusCode, 400);
});
//unhappy path:  invalid userId format --> 400
it('POST /user/login and POST /user/logout cover success, 400, and revoked sessions', async (t) => {
  const missingCreds = await client.post('user/login', { json: {} });
  t.is(missingCreds.statusCode, 400);

  //unhappy path:  wrong credentials --> 401
  const wrongCreds = await client.post('user/login', {
    json: { username: 'sampleuser', password: 'wrongpassword' }
  });
  t.is(wrongCreds.statusCode, 401);

  //happy path:  correct credentials --> 200
  const okLogin = await client.post('user/login', {
    json: { username: 'sampleuser', password: 'samplepassword' }
  });
  t.is(okLogin.statusCode, 200);
  t.truthy(okLogin.body.data.token);

  //happy path:  logout and verify token is revoked
  const logout = await client.post('user/logout', {
    headers: { authorization: `Bearer ${okLogin.body.data.token}` }
  });
  t.is(logout.statusCode, 200);
  t.deepEqual(logout.body.data, { loggedOut: true });

  // unhappy path:  revoked token --> 401
  const revokedToken = await client.get('user', {
    headers: { authorization: `Bearer ${okLogin.body.data.token}` }
  });
  t.is(revokedToken.statusCode, 401);
});
// unhappy path:  invalid userId format --> 400
it('POST /user creates user with defaults or full payload, rejects invalid or duplicate userId', async (t) => {
  const invalidAge = await client.post('user', {
    json: { userId: 'minor_user', name: 'Minor', age: 16, password: 'minor-password' }
  });
  t.is(invalidAge.statusCode, 400);

  const minimalCreated = await client.post('user', {
    json: { userId: 'minimal_member', name: 'Minimal Member', age: 21, password: 'minimal-pass-123' }
  });
  t.is(minimalCreated.statusCode, 201);
  t.is(minimalCreated.body.data.userId, 'minimal_member');
  t.true(Array.isArray(minimalCreated.body.data.favoriteMovies));
  t.is(minimalCreated.body.data.favoriteMovies.length, 0);
  t.is(minimalCreated.body.data.passwordHash, undefined);

  const created = await client.post('user', {
    json: {
      userId: 'test_member',
      name: 'Test Member',
      age: 24,
      password: 'test-member-pass',
      favoriteMovies: [1]
    }
  });
  t.is(created.statusCode, 201);
  t.is(created.body.data.userId, 'test_member');
  t.is(created.body.data.favoriteMovies[0].id, 1);

  const createdLogin = await client.post('user/login', {
    json: { username: 'test_member', password: 'test-member-pass' }
  });
  t.is(createdLogin.statusCode, 200);
  t.truthy(createdLogin.body.data.token);

  const duplicate = await client.post('user', {
    json: { userId: 'test_member', name: 'Test Member 2', age: 25, password: 'test-member-pass' }
  });
  t.is(duplicate.statusCode, 409);
});

it('PUT /user/:userId updates profile and rejects restricted fields and non-owned users', async (t) => {
  const user3 = await authenticate('nikos_m', 'nikos-pass-123');
  const beforeUser = await user3.client.get('user/3');
  const originalId = beforeUser.body.data.id;

  const updated = await user3.client.put('user/3', {
    json: {
      name: 'Nikos Updated',
      age: 29,
      job: 'Senior Analyst'
    }
  });
  t.is(updated.statusCode, 200);
  t.is(updated.body.data.id, originalId);
  t.is(updated.body.data.name, 'Nikos Updated');
  t.is(updated.body.data.password, undefined);

  const restricted = await user3.client.put('user/3', {
    json: { id: 999, password: 'hackedpassword' }
  });
  t.is(restricted.statusCode, 400);

  const missing = await user3.client.put('user/9999', {
    json: { name: 'Ghost', age: 30 }
  });
  t.is(missing.statusCode, 403);
});

it('PUT /user/:userId/password and /email cover valid and invalid cases and login with new password', async (t) => {
  const user3 = await authenticate('nikos_m', 'nikos-pass-123');
  const badPass = await user3.client.put('user/3/password', {
    json: { password: '1234567' }
  });
  t.is(badPass.statusCode, 400);

  const okPass = await user3.client.put('user/3/password', {
    json: { password: 'newpassword123' }
  });
  t.is(okPass.statusCode, 200);

  const oldToken = await user3.client.get('user/3');
  t.is(oldToken.statusCode, 401);
  const loginWithNewPass = await authenticate('nikos_m', 'newpassword123');
  t.is(loginWithNewPass.response.statusCode, 200);
  const updatedClient = loginWithNewPass.client;

  const badEmail = await updatedClient.put('user/3/email', {
    json: { email: 'not-an-email' }
  });
  t.is(badEmail.statusCode, 400);

  const okEmail = await updatedClient.put('user/3/email', {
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

  const leftSwipe = await client.post('user/1/swipe', {
    json: { targetUserId: 3, direction: 'left' }
  });
  t.is(leftSwipe.statusCode, 200);
  t.is(leftSwipe.body.data.matched, false);

  const matchSwipe = await client.post('user/1/swipe', {
    json: { targetUserId: 2, direction: 'right' }
  });
  t.is(matchSwipe.statusCode, 200);
  t.is(matchSwipe.body.data.matched, true);
});

it('DELETE /user/:userId deletes existing user and returns 404 for missing', async (t) => {
  const created = await client.post('user', {
    json: {
      userId: 'temp_delete_user',
      name: 'Temp User',
      age: 22,
      password: 'temporary-password'
    }
  });
  const createdId = created.body.data.id;

  const createdLogin = await authenticate('temp_delete_user', 'temporary-password');
  t.is(createdLogin.response.statusCode, 200);
  const delOk = await createdLogin.client.delete(`user/${createdId}`);
  t.is(delOk.statusCode, 200);

  const revokedAfterDelete = await createdLogin.client.get(`user/${createdId}`);
  t.is(revokedAfterDelete.statusCode, 401);

  const confirmedMissing = await client.get(`user/${createdId}`);
  t.is(confirmedMissing.statusCode, 404);
});