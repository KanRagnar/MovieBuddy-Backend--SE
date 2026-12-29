import http from 'k6/http';
import { check } from 'k6';

// validates that a request sends an HTTP 200 response, returns valid JSON, and contains a success: true field and an array in data. 

export function checkListEndpoint(baseUrl, route, testType) {
  const response = http.get(`${baseUrl}${route}`, {
    tags: { route, test_type: testType },
  });

  let body = null;
  try {
    body = response.json();
  } catch {
    // Μη-JSON απάντηση: το check παρακάτω θα αποτύχει.
  }

  //
  check(response, {
    [`${route} returns a successful list`]: (res) =>
      res.status === 200 &&
      body !== null &&
      body.success === true &&
      Array.isArray(body.data),
  });
}