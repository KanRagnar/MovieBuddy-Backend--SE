import { checkListEndpoint } from './list_endpoints.js';

//const baseUrl = (__ENV.BASE_URL || 'http://127.0.0.1:3000').replace(/\/$/, '');
// This test simulates a constant load of requests to the /title endpoint for 1 minute.
const baseUrl = ('http://127.0.0.1:3000').replace(/\/$/, '');

export const options = { // This test simulates a constant load of requests to the /title endpoint for 1 minute.
  scenarios: {
    load_titles: {
      executor: 'constant-vus',
     // vus: Number(__ENV.LOAD_TEST_VUS || 5),
      vus: Number(5),
      duration: '3m', target: 10 ,
      duration: '5m', target: 10 ,
      duration: '10m', target: 37 ,
      duration: '3m', target: 0 ,
      //duration: '1m',
    },
  },
  thresholds: { 
    http_req_duration: ['p(95)<1000'],// 95% of requests should complete below 1000ms
    http_req_failed: ['rate<0.01'],//  Less than 1% of requests should fail
    checks: ['rate>0.99'],//more than 99% of checks should pass
  },
};

export default function () {
  checkListEndpoint(baseUrl, '/title', 'load');
}