import test from 'ava';
import app from '../app.js';
import { createAuthenticatedTestClient } from './helpers.js';

// Χρησιμοποιούμε test.serial ώστε τα tests να τρέχουν με σειρά και να μην συγκρούονται στα mock δεδομένα
const it = test.serial;

let server;
let client;
let authenticate;

test.before(async () => {
  ({ server, client, authenticate } = await createAuthenticatedTestClient(app));
});

test.after.always(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

it('GET /review returns reviews list', async (t) => {
  const res = await client.get('review');
  t.is(res.statusCode, 200);
  t.true(res.body.success);
  t.true(Array.isArray(res.body.data));
});

it('GET /review/:reviewId validates id and handles 404 for missing review', async (t) => {
  const badIdRes = await client.get('review/invalid-id');
  t.is(badIdRes.statusCode, 400);

  const missingRes = await client.get('review/999999');
  t.is(missingRes.statusCode, 404);
});

it('POST /title/:titleId/Review validates payload and creates a review', async (t) => {
  // Άκυρο titleId -> 400
  const badTitleId = await client.post('title/abc/Review', {
    json: { comment: 'Great movie', rate: 8 }
  });
  t.is(badTitleId.statusCode, 400);

  // Κενό comment -> 400
  const emptyComment = await client.post('title/1/Review', {
    json: { comment: '', rate: 8 }
  });
  t.is(emptyComment.statusCode, 400);

  // Comment πάνω από 80 χαρακτήρες -> 400
  const longComment = await client.post('title/1/Review', {
    json: { comment: 'a'.repeat(81), rate: 8 }
  });
  t.is(longComment.statusCode, 400);

  // Rate εκτός του 1..10 -> 400
  const badRate = await client.post('title/1/Review', {
    json: { comment: 'Solid watch', rate: 11 }
  });
  t.is(badRate.statusCode, 400);

  // Έγκυρη δημιουργία κριτικής -> 200 ή 201 (ανάλογα με τον controller σου)
  const created = await client.post('title/1/Review', {
    json: { comment: 'Really enjoyed the pacing and acting', rate: 9, userId: 2 }
  });
  t.true([200, 201].includes(created.statusCode));
  t.true(created.body.success);
  t.is(created.body.data.userId, 1);

  const reviewId = created.body.data.id;
  const otherUser = await authenticate('eleni_k', 'eleni-pass-123');
  const forbiddenUpdate = await otherUser.client.put(`review/${reviewId}`, {
    json: { comment: 'Not my review', rate: 1 }
  });
  t.is(forbiddenUpdate.statusCode, 403);

  const updated = await client.put(`review/${reviewId}`, {
    json: { comment: 'Updated my review', rate: 8 }
  });
  t.is(updated.statusCode, 200);
  t.is(updated.body.data.comment, 'Updated my review');

  const deleted = await client.delete(`review/${reviewId}`);
  t.is(deleted.statusCode, 200);
});

it('PUT /review/:reviewId and DELETE /review/:reviewId handle valid and invalid/missing cases', async (t) => {
  // Άκυρο reviewId -> 400
  const badUpdateId = await client.put('review/abc', {
    json: { comment: 'Updated comment', rate: 7 }
  });
  t.is(badUpdateId.statusCode, 400);

  // Ανύπαρκτο reviewId -> 404
  const missingUpdate = await client.put('review/999999', {
    json: { comment: 'Updated comment', rate: 7 }
  });
  t.is(missingUpdate.statusCode, 404);

  // Διαγραφή ανύπαρκτης κριτικής -> 404
  const missingDelete = await client.delete('review/999999');
  t.is(missingDelete.statusCode, 404);
});