import test from 'ava';
import {
  createText,
  deleteTextById,
  getTextById,
  getTextsByUser
} from '../services/textService.js';

const it = test.serial;

it('creates a text with normalized participants, trimmed script, and supplied date', async (t) => {
  const created = await createText({
    sender: { userId: 'sampleuser' },
    receiver: { userId: 'eleni_k' },
    script: '  Hello there!  ',
    date: '2026-12-08'
  });

  t.is(created.sender, 'sampleuser');
  t.is(created.receiver, 'eleni_k');
  t.is(created.script, 'Hello there!');
  t.is(created.date, '2026-12-08');
  t.true(Number.isInteger(created.id));

  const retrieved = await getTextById(created.id);
  t.deepEqual(retrieved, created);
});

it('creates a text with the default date and rejects missing participants', async (t) => {
  const created = await createText({
    sender: 'sampleuser',
    receiver: 'eleni_k',
    script: 'Default date'
  });

  t.is(created.date, new Date().toISOString().split('T')[0]);
  await deleteTextById(created.id);

  const missingReceiverError = await t.throwsAsync(
    createText({ sender: 'sampleuser', script: 'Missing receiver' }),
    { message: 'Both sender and receiver are required' }
  );
  t.is(missingReceiverError.statusCode, 400);
});

it('gets texts sent or received by an existing user and rejects unknown users', async (t) => {
  const texts = await getTextsByUser('sampleuser');

  t.true(texts.length > 0);
  t.true(texts.every((text) => text.sender === 'sampleuser' || text.receiver === 'sampleuser'));

  const unknownUserError = await t.throwsAsync(getTextsByUser('unknown_user'), {
    message: "User 'unknown_user' not found"
  });
  t.is(unknownUserError.statusCode, 404);
});

it('deletes a text and returns not found for a missing ID', async (t) => {
  const created = await createText({
    sender: 'sampleuser',
    receiver: 'eleni_k',
    script: 'Delete this text',
    date: '2026-12-08'
  });

  t.true(await deleteTextById(created.id));
  const missingTextError = await t.throwsAsync(getTextById(created.id), {
    message: `Text with ID ${created.id} not found`,
  });
  t.is(missingTextError.statusCode, 404);

  const missingDeleteError = await t.throwsAsync(deleteTextById(created.id), {
    message: `Text with ID ${created.id} not found`,
  });
  t.is(missingDeleteError.statusCode, 404);
});

it('rejects creation of a text with empty script', async (t) => {
  const emptyScriptError = await t.throwsAsync(
    createText({ sender: 'sampleuser', receiver: 'eleni_k', script: '   ' }),
    { message: 'Message script must contain 1 to 2000 characters' }
  );
  t.is(emptyScriptError.statusCode, 400);
});

it('Message to non-existing user should throw an error', async (t) => {
  const missingUser = 'non-existing-user-999';
  let nonExistingUserError = await t.throwsAsync(
    createText({ sender: missingUser, receiver: 'sampleuser', script: 'Hello' }),
    { message: `User '${missingUser}' not found` } 
  );

  t.is(nonExistingUserError.statusCode, 404);
  nonExistingUserError = await t.throwsAsync(
    createText({ sender: 'sampleuser', receiver: missingUser, script: 'Hello' }),
    { message: `User '${missingUser}' not found` } 
  );

  t.is(nonExistingUserError.statusCode, 404);
});