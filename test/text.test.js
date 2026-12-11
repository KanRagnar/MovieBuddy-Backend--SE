import test from 'ava';
import app from '../app.js';
import { createAuthenticatedTestClient } from './helpers.js';

const it = test.serial;

let server;
let client;
let authenticate;
let unauthenticatedClient;

test.before(async () => { // Start the server and create an authenticated test client before running tests
  ({ server, client, authenticate, unauthenticatedClient } = await createAuthenticatedTestClient(app));
});

test.after.always(async () => {// Close the server after all tests have run
  if (server) await new Promise((resolve) => server.close(resolve));
});

//unhappy path:send messages while having unauthenticated access --> 401
it('requires authentication and attributes new messages to the authenticated sender', async (t) => {
  const unauthorized = await unauthenticatedClient.post('text', {
    json: { sender: 'eleni_k', receiver: 'sampleuser', script: 'Spoofed sender' }
  });
  t.is(unauthorized.statusCode, 401);

  const created = await client.post('text', {
    json: { sender: 'eleni_k', receiver: 'eleni_k', script: '  Hello Eleni!  ' }
  });
  
  t.is(created.statusCode, 201);
  t.is(created.body.data.sender, 'sampleuser');
  t.is(created.body.data.receiver, 'eleni_k');
  t.is(created.body.data.script, 'Hello Eleni!');

  const recipient = await authenticate('eleni_k', 'eleni-pass-123');
  const readByRecipient = await recipient.client.get(`text/${created.body.data.id}`);
  t.is(readByRecipient.statusCode, 200);

  const unrelatedUser = await authenticate('nikos_m', 'nikos-pass-123');
  const forbidden = await unrelatedUser.client.get(`text/${created.body.data.id}`);
  t.is(forbidden.statusCode, 403);

  const nestedMessages = await client.get('user/sampleuser/text');
  t.is(nestedMessages.statusCode, 200);
  t.true(nestedMessages.body.data.some((text) => text.id === created.body.data.id));

  const forgedSender = await client.get('user/eleni_k/text');
  t.is(forgedSender.statusCode, 403);

  const deleted = await recipient.client.delete(`text/${created.body.data.id}`);
  t.is(deleted.statusCode, 200);
});

//unhappy path:  reject invalid text payloads and unknown recipients
it('rejects invalid text payloads and unknown recipients', async (t) => {
  const emptyBody = await client.post('text', { json: {} });
  t.is(emptyBody.statusCode, 400);

  const unknownRecipient = await client.post('text', {
    json: { receiver: 'unknown_user', script: 'Hello' }
  });
  t.is(unknownRecipient.statusCode, 404);

  const unmatchedRecipient = await client.post('text', {
    json: { receiver: 'nikos_m', script: 'Hello' }
  });
  t.is(unmatchedRecipient.statusCode, 403);
});
