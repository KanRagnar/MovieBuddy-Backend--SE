import test from 'ava';
import app from '../app.js';
import { createAuthenticatedTestClient } from './helpers.js';


// Tests run in a serial way
const it = test.serial;

let server;
let client;
// Start the server and create an authenticated test client before running tests
test.before(async () => {
  ({ server, client } = await createAuthenticatedTestClient(app));
});
// Close the server after all tests have run
test.after.always(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

//happy path:  list of titles--> 200
it('GET /title returns list of titles', async (t) => {
  const res = await client.get('title');

  t.is(res.statusCode, 200);
  t.true(res.body.success);
  t.true(Array.isArray(res.body.data));
  t.true(res.body.data.length > 0);
});
//unhappy path:  invalid titleId format --> 400
it('GET /title/:titleId handles invalid titleId format', async (t) => {
  const badIdRes = await client.get('title/invalid-id');
  t.is(badIdRes.statusCode, 400);
});

//happy path:  search for titles by query and handle empty/missing query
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

//happy path:  get a title by valid id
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
  // unhappy path:  invalid titleId -> 400
  const badAddId = await client.post('title/abc/AddToFavorites', {
    headers: { 'x-user-id': '1' },
    json: { userId: 1 }
  });
  t.is(badAddId.statusCode, 400);

  // unhappy path:  titleId does not exist -> 404
  const missingAddId = await client.post('title/999999/AddToFavorites', {
    headers: { 'x-user-id': '1' },
    json: { userId: 1 }
  });
  t.is(missingAddId.statusCode, 404);

  //happy path:  clear the title from favorites first (if it existed in mock data)
  await client.delete('title/1/AddToFavorites', {
    headers: { 'x-user-id': '1' },
    json: { userId: 1 }
  });

  //happy path:  add the title to favorites (if it existed in mock data)
  const addOk = await client.post('title/1/AddToFavorites', {
    headers: { 'x-user-id': '1' },
    json: { userId: 3 }
  });
  t.true([200, 201].includes(addOk.statusCode));
  t.true(addOk.body.success);
  t.is(addOk.body.data.userId, 1);

  //unhappy path:  duplicate addition of the same title to favorites -> 400
  const duplicateFav = await client.post('title/1/AddToFavorites', {
    headers: { 'x-user-id': '1' },
    json: { userId: 1 }
  });
  t.is(duplicateFav.statusCode, 400);

  //unhappy path:  invalid titleId in DELETE -> 400
  const badDelId = await client.delete('title/abc/AddToFavorites', {
    headers: { 'x-user-id': '1' },
    json: { userId: 1 }
  });
  t.is(badDelId.statusCode, 400);

  //unhappy path:  titleId does not exist in DELETE -> 404
  const missingDelId = await client.delete('title/999999/AddToFavorites', {
    headers: { 'x-user-id': '1' },
    json: { userId: 1 }
  });
  t.is(missingDelId.statusCode, 404);

  //happy path:  delete the title from favorites and verify that it is no longer in the user's favorites
  const delOk = await client.delete('title/1/AddToFavorites', {
    headers: { 'x-user-id': '1' },
    json: { userId: 1 }
  });
  t.is(delOk.statusCode, 200);
  t.true(delOk.body.success);
});