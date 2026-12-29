import { checkListEndpoint } from './list_endpoints.js';

//const baseUrl = (__ENV.BASE_URL || 'http://127.0.0.1:3000').replace(/\/$/, '');
const baseUrl = ('http://127.0.0.1:3000').replace(/\/$/, '');
export const options = {
  scenarios: {
    spike_reviews: {
      executor: 'ramping-vus',
      startVUs: 1,
      stages: [
        /*
        { duration: '10s', target: Number(__ENV.SPIKE_B_VUS || 15) },// ramp up to the target number of VUs over 10 seconds
        { duration: '20s', target: Number(__ENV.SPIKE_B_VUS || 15) },// hold the target number of VUs for 20 seconds
        { duration: '10s', target: 1 },
         */
        /*
        { duration: '30s', target: 2 },   // Baseline
        { duration: '1s', target: 50 },   // Sudden spike
        { duration: '1m', target: 50 },   // Sustain spike
        { duration: '1s', target: 2 },    // Sudden drop
        { duration: '30s', target: 2 },   // Recovery
        { duration: '5s', target: 0 },    // Stop
        */
         { duration: '30s', target: 2 },   // Baseline
         { duration: '1s', target: 50 },   // Sudden spike
         { duration: '20s', target: 50 },   //Sustain spike
       // { duration: '1s', target: 50 },   // Sudden spike
       // { duration: '1m', target: 50 },   // Sustain spike
        { duration: '1s', target: 2 },    // Sudden drop
        { duration: '30s', target: 2 },   // Recovery
        { duration: '5s', target: 0 },    // Stop
      ],
    },
  },
  thresholds: {
    http_req_duration: ['p(95)<1000'],// 95% of requests should complete below 1000ms
    http_req_failed: ['rate<0.01'],//  Less than 1% of requests should fail
    checks: ['rate>0.99'],//more than 99% of checks should pass
  },
};

export default function () {
  checkListEndpoint(baseUrl, '/review', 'spike');//checks the /review endpoint with the spike test type
}