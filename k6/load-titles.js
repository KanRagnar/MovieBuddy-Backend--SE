import http from 'k6/http';
import { check, sleep } from 'k6';

const baseUrl = (__ENV.BASE_URL || 'http://127.0.0.1:3000').replace(/\/$/, '');

export const options = {
  stages: [
    { duration: '30s', target: 10 },
    { duration: '30s', target: 25 },
    { duration: '30s', target: 50 },
    { duration: '30s', target: 75 },
    { duration: '30s', target: 100 },
    { duration: '1m', target: 100 },
    { duration: '15s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<1000'],
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.99'],
  },
};

function parseJson(response) {
  try {
    return response.json();
  } catch {
    return null;
  }
}

export default function () {
  const listResponse = http.get(`${baseUrl}/title`, {
    tags: { route: '/title', test_type: 'load' },
  });
  const listBody = parseJson(listResponse);

  const listIsValid = check(listResponse, {
    'title list returns 200 with results': (res) =>
      res.status === 200 &&
      listBody !== null &&
      listBody.success === true &&
      Array.isArray(listBody.data) &&
      listBody.data.length > 0,
  });

  if (!listIsValid) {
    sleep(1);
    return;
  }

  const titles = listBody.data;
  const title = titles[Math.floor(Math.random() * titles.length)];

  const detailResponse = http.get(`${baseUrl}/title/${title.id}`, {
    tags: { route: '/title/:titleId', test_type: 'load' },
  });
  const detailBody = parseJson(detailResponse);

  check(detailResponse, {
    'title details match selected title': (res) =>
      res.status === 200 &&
      detailBody !== null &&
      detailBody.success === true &&
      detailBody.data.id === title.id,
  });

  const searchUrl =
    `${baseUrl}/title/search?query=${encodeURIComponent(title.title)}`;
  const searchResponse = http.get(searchUrl, {
    tags: { route: '/title/search', test_type: 'load' },
  });
  const searchBody = parseJson(searchResponse);

  check(searchResponse, {
    'search returns selected title': (res) =>
      res.status === 200 &&
      searchBody !== null &&
      searchBody.success === true &&
      Array.isArray(searchBody.data) &&
      searchBody.data.some((result) => result.id === title.id),
  });

  sleep(1);
}