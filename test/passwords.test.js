import test from 'ava';
import { mockUsers } from '../config/constants.js';
import { loginUser } from '../services/userService.js';
import { comparePassword, hashPassword } from '../utils/passwords.js';

test('hashes passwords with unique salts and verifies only the matching password', async (t) => {
  const firstHash = await hashPassword('correct-horse-battery');
  const secondHash = await hashPassword('correct-horse-battery');

  t.not(firstHash, secondHash);
 //happy path:  verify that the correct password matches the hash 
  t.true(await comparePassword('correct-horse-battery', firstHash));
  //unhappy path:  verify that an incorrect password does not match the hash
  t.false(await comparePassword('incorrect-password', firstHash));
  //unhappy path:  verify that an invalid hash does not match the password
  t.false(await comparePassword('correct-horse-battery', 'invalid-hash'));
  await t.throwsAsync(hashPassword('short'), { message: 'Password must be between 8 and 128 characters' });
});

//happy path:  test that a legacy plaintext password is upgraded to a hashed password after successful login.
test('upgrades a legacy plaintext password after successful login', async (t) => {
  const user = mockUsers[0];
  const originalPassword = user.password;
  const originalHash = user.passwordHash;
  user.password = 'legacy-password-123';
  delete user.passwordHash;

  try {
//happy path:  login with the legacy password and verify that it is upgraded to a hashed password
    const result = await loginUser(user.userId, 'legacy-password-123');
    t.is(result.user.password, undefined);
    t.is(result.user.passwordHash, undefined);
    t.true(user.passwordHash.startsWith('scrypt$'));
    t.is(user.password, undefined);
    //unhappy path: login with wrong password should fail after the password has been upgraded
    await t.throwsAsync(loginUser(user.userId, 'wrong-password'), {
      message: 'Invalid username or password'
    });
  } finally {//set the user back to its original state to avoid side effects on other tests
    if (originalPassword === undefined) delete user.password;
    else user.password = originalPassword;
    if (originalHash === undefined) delete user.passwordHash;
    else user.passwordHash = originalHash;
  }
});
