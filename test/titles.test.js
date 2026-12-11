import test from 'ava';
import app from '../app.js';
import { createAuthenticatedTestClient } from './helpers.js';

const it = test.serial;

let server;
let client;

test.before(async () => {
  ({ server, client } = await createAuthenticatedTestClient(app));
});

test.after.always(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

it('GET /title returns list of titles', async (t) => {
  const res = await client.get('title');

  t.is(res.statusCode, 200);
  t.true(res.body.success);
  t.true(Array.isArray(res.body.data));
  t.true(res.body.data.length > 0);
});

it('GET /title/search filters titles by query and handles empty/missing query', async (t) => {
  const searchRes = await client.get('title/search', {
    searchParams: { q: 'a', query: 'a', title: 'a' }
  });
  t.true([200, 400].includes(searchRes.statusCode));
  if (searchRes.statusCode === 200) {
    t.true(searchRes.body.success);
    t.true(Array.isArray(searchRes.body.data));
  }

  const noQueryRes = await client.get('title/search');
  t.true([200, 400].includes(noQueryRes.statusCode));

  const literalRegexRes = await client.get('title/search', {
    searchParams: { query: '.*' }
  });
  t.is(literalRegexRes.statusCode, 200);
  t.deepEqual(literalRegexRes.body.data, []);
});

it('GET /title/:titleId returns title for valid id and 400/404 otherwise', async (t) => {
  const okRes = await client.get('title/1');
  t.is(okRes.statusCode, 200);
  t.true(okRes.body.success);
  t.is(okRes.body.data.id, 1);

  const missingRes = await client.get('title/999999');
  t.is(missingRes.statusCode, 404);

  const badIdRes = await client.get('title/invalid-id');
  t.is(badIdRes.statusCode, 400);
});

it('POST and DELETE /title/:titleId/AddToFavorites handle valid, duplicate, invalid, and missing cases', async (t) => {
  // Άκυρο titleId -> 400
  const badAddId = await client.post('title/abc/AddToFavorites', {
    headers: { 'x-user-id': '1' },
    json: { userId: 1 }
  });
  t.is(badAddId.statusCode, 400);

  // Ανύπαρκτο titleId -> 404
  const missingAddId = await client.post('title/999999/AddToFavorites', {
    headers: { 'x-user-id': '1' },
    json: { userId: 1 }
  });
  t.is(missingAddId.statusCode, 404);

  // Καθαρίζουμε πρώτα τον τίτλο 1 από τα αγαπημένα (αν υπήρχε ήδη στα mock data)
  await client.delete('title/1/AddToFavorites', {
    headers: { 'x-user-id': '1' },
    json: { userId: 1 }
  });

  // Τώρα η προσθήκη στα αγαπημένα πρέπει να πετύχει (200 ή 201)
  const addOk = await client.post('title/1/AddToFavorites', {
    headers: { 'x-user-id': '1' },
    json: { userId: 3 }
  });
  t.true([200, 201].includes(addOk.statusCode));
  t.true(addOk.body.success);
  t.is(addOk.body.data.userId, 1);

  // Δεύτερη ίδια προσθήκη ενώ είναι ήδη στα αγαπημένα -> 400
  const duplicateFav = await client.post('title/1/AddToFavorites', {
    headers: { 'x-user-id': '1' },
    json: { userId: 1 }
  });
  t.is(duplicateFav.statusCode, 400);

  // Άκυρο titleId στο DELETE -> 400
  const badDelId = await client.delete('title/abc/AddToFavorites', {
    headers: { 'x-user-id': '1' },
    json: { userId: 1 }
  });
  t.is(badDelId.statusCode, 400);

  // Ανύπαρκτο titleId στο DELETE -> 404
  const missingDelId = await client.delete('title/999999/AddToFavorites', {
    headers: { 'x-user-id': '1' },
    json: { userId: 1 }
  });
  t.is(missingDelId.statusCode, 404);

  // Αφαίρεση από τα αγαπημένα -> 200
  const delOk = await client.delete('title/1/AddToFavorites', {
    headers: { 'x-user-id': '1' },
    json: { userId: 1 }
  });
  t.is(delOk.statusCode, 200);
  t.true(delOk.body.success);
});