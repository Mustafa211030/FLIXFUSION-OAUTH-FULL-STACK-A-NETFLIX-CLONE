import { test, describe, before } from 'node:test';
import assert from 'node:assert/strict';
import dotenv from 'dotenv';

before(() => {
  dotenv.config({ path: '.env.test' });
});

// FlixFusion: an API-level test using supertest — exercises the real
// Express app (middleware stack, routing) over a simulated HTTP request,
// WITHOUT needing a running server process or a real port bound. We
// deliberately test only /api/health here, since it's the one route with
// zero MongoDB dependency — every other route needs a live database
// connection to answer meaningfully (see docs/testing.md for how to test
// those with a real or in-memory MongoDB instance).
describe('GET /api/health', () => {
  test('responds 200 with a success message', async () => {
    const request = (await import('supertest')).default;
    const { default: app } = await import('../app.js');

    const response = await request(app).get('/api/health');

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
  });

  test('unknown routes return a clean 404, not a raw Express error page', async () => {
    const request = (await import('supertest')).default;
    const { default: app } = await import('../app.js');

    const response = await request(app).get('/api/this-route-does-not-exist');

    assert.equal(response.status, 404);
    assert.equal(response.body.success, false);
  });
});
