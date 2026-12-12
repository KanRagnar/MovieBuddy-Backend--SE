import test from 'ava';
import app from '../app.js';
import { createAuthenticatedTestClient } from './helpers.js';

// Tests run in a serial way
const it = test.serial;

let server;
let client;
let authenticate;

test.before(async () => {// Start the server and create an authenticated test client before running tests
  ({ server, client, authenticate } = await createAuthenticatedTestClient(app));
});

test.after.always(async () => {// Close the server after all tests have run
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});
//happy path:  list of reviews--> 200
it('GET /review returns reviews list', async (t) => { // Test that GET /review returns a list of reviews
  const res = await client.get('review');
  t.is(res.statusCode, 200);
  t.true(res.body.success);
  t.true(Array.isArray(res.body.data));
});

//unhappy path:  invalid reviewId -->400
it('GET /review/:reviewId validates id and handles 404 for missing review', async (t) => {// Test that GET /review/:reviewId validates the reviewId and handles missing reviews
  const badIdRes = await client.get('review/invalid-id');// Invalid reviewId format-> 400
  t.is(badIdRes.statusCode, 400); 

//unhappy path:  non-existent reviewId --> 404
  const missingRes = await client.get('review/999999'); // valid review but Non-existent reviewId -> 404
  t.is(missingRes.statusCode, 404);
});

//
it('POST, PUT /title/:titleId/Review validates payload and creates a review', async (t) => {
  //unhappy path invalid titleId -> 400
  const badTitleId = await client.post('title/abc/Review', {
    json: { comment: 'Great movie', rate: 8 }
  });
  t.is(badTitleId.statusCode, 400);

  //unhappy path: no comment -> 400
  const emptyComment = await client.post('title/1/Review', {
    json: { comment: '', rate: 8 }
  });
  t.is(emptyComment.statusCode, 400);

  //unhappy path: Comment over 80 charachters -> 400
  const longComment = await client.post('title/1/Review', {
    json: { comment: 'a'.repeat(81), rate: 8 }
  });
  t.is(longComment.statusCode, 400);

  //unhappy path: Rate  > 10 -> 400
  const overRate = await client.post('title/1/Review', {
    json: { comment: 'Solid watch', rate: 11 }
  });
 //unhappy path: Rate  = 0-> 400
  const underRate = await client.post('title/1/Review', {
    json: { comment: 'Solid watch', rate: 0 }
  });
  t.is(underRate.statusCode, 400);

  const badRate = await client.post('title/1/Review', {
    json: { comment: 'Solid watch', rate: 11 }
  });
  t.is(badRate.statusCode, 400);

  // happy path: valid review creation -> 200 ή 201 (controller dependent)
  const created = await client.post('title/1/Review', {
    json: { comment: 'Really enjoyed the pacing and acting', rate: 9, userId: 2 }
  });
  t.true([200, 201].includes(created.statusCode));
  t.true(created.body.success);
  t.is(created.body.data.userId, 1);
  
 // Unhappy path: another user tries to update someone else's review -> 403
  const reviewId = created.body.data.id;
  const otherUser = await authenticate('eleni_k', 'eleni-pass-123');// Authenticate as a different user to test authorization
  const forbiddenUpdate = await otherUser.client.put(`review/${reviewId}`, {
    json: { comment: 'Not my review', rate: 1 }
  });
  t.is(forbiddenUpdate.statusCode, 403);

 //happy path: client updates their own review -> 200
  const updated = await client.put(`review/${reviewId}`, {
    json: { comment: 'Updated my review', rate: 8 }
  });
  t.is(updated.statusCode, 200);
  t.is(updated.body.data.comment, 'Updated my review');
});


it('PUT /review/:reviewId handle valid and invalid/missing cases', async (t) => {
 
  //Unhappy path: update on non-valid reviewId -> 400
  const non_valid_UpdateId = await client.put('review/abc', {
    json: { comment: 'Updated comment', rate: 7 }
  });
  t.is(non_valid_UpdateId.statusCode, 400);
  
  //Unhappy path:update with empty comment--> 400
  const empty_comment  = await client.put ('review/1', {
    json: { comment: '', rate: 7 }
  });
  t.is(empty_comment.statusCode, 400);

  // Unhappy path: update on non-existent review id -> 404
  const missing_Updateid = await client.put('review/999999', {
    json: { comment: 'Updated comment', rate: 7 }
  });
  t.is(missing_Updateid.statusCode, 404);
  
  //Unhappy path:update with comment over 80 characters --> 400
  const long_comment = await client.put('review/1',{
    json: { comment: 'a'.repeat(81), rate: 7 
    }});
  t.is(long_comment.statusCode, 400); 
  
  //Unhappy path : update with rate > 10 --> 400
  const over_rate = await client.put('review/1', {
    json: { comment: 'Updated comment', rate: 11 }
  });
  t.is(over_rate.statusCode, 400);
  
  //Unhappy path: update with rate < 1 --> 400
  const under_rate = await client.put('review/1', {
    json: { comment: 'Updated comment', rate: 0 }
  });
  t.is(under_rate.statusCode, 400);

});


it('DELETE /review/:reviewId handle valid and invalid/missing cases', async (t) => {
 // Unhappy path: Delete non-existent review -> 404
  const missingDelete = await client.delete('review/999999');
  t.is(missingDelete.statusCode, 404);
  
  //Unhappy path:Delete with non-valid reviewId -> 400
  const non_valid_DeleteId = await client.delete('review/abc');
  t.is(non_valid_DeleteId.statusCode, 400); 

  //Unhappy path: Delete another user's review -> 403
  const created = await client.post('title/1/Review', {
    json: { comment: 'Review to be deleted', rate: 7, userId: 2 }
  });
  const reviewId = created.body.data.id;
  const otherUser = await authenticate('eleni_k', 'eleni-pass-123');
  const forbiddenDelete = await otherUser.client.delete(`review/${reviewId}`);
  t.is(forbiddenDelete.statusCode, 403);

  //happy path: Delete own review -> 200
  const deleted = await client.delete(`review/${reviewId}`);
  t.is(deleted.statusCode, 200);

});

