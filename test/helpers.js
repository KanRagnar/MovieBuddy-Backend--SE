import got from 'got';
import { updateUserPassword } from '../services/userService.js';

export const createAuthenticatedTestClient = async (app) => {
  await updateUserPassword(1, 'samplepassword');
  await updateUserPassword(2, 'eleni-pass-123');
  await updateUserPassword(3, 'nikos-pass-123');
  const server = await new Promise((resolve) => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
  });
  const { port } = server.address();
  const prefixUrl = `http://127.0.0.1:${port}`;
  const authenticate = async (username, password) => {
    const response = await got.post(`${prefixUrl}/user/login`, {
      json: { username, password },
      throwHttpErrors: false,
      responseType: 'json'
    });
    const authenticatedClient = response.statusCode === 200
      ? got.extend({
        prefixUrl,
        throwHttpErrors: false,
        responseType: 'json',
        headers: { authorization: `Bearer ${response.body.data.token}` }
      })
      : null;
    return { response, client: authenticatedClient };
  };
  const { client } = await authenticate('sampleuser', 'samplepassword');

  return {
    server,
    client,
    authenticate,
    unauthenticatedClient: got.extend({
      prefixUrl,
      throwHttpErrors: false,
      responseType: 'json'
    })
  };
};
