import { checkListEndpoint } from './list_endpoints.js';

//const baseUrl = (__ENV.BASE_URL || 'http://127.0.0.1:3000').replace(/\/$/, '');
const baseUrl = ('http://127.0.0.1:3000').replace(/\/$/, '');
// This test simulates a constant load of requests to the /review endpoint for 1 minute for 100 VUs.
//
export const options = {
  scenarios: {
    load_reviews: {
      executor: 'constant-vus',
     // vus: Number(__ENV.LOAD_B_VUS || 5),
      vus: Number(5),
      //duration: '1m',
      duration: '3m', target: 10 ,
      duration: '5m', target: 10 ,
      duration: '10m', target: 37 ,
      duration: '3m', target: 0 ,
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<1000'],// 95% of requests should complete below 1000ms
    http_req_failed: ['rate<0.01'],//  Less than 1% of requests should fail
    checks: ['rate>0.99'],//more than 99% of checks should pass
  },
};

export default function () {
  checkListEndpoint(baseUrl, '/review', 'load');//checks the /review endpoint with the load test type
}