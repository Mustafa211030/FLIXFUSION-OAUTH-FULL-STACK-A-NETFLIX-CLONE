import { test, describe, before } from 'node:test';
import assert from 'node:assert/strict';
import dotenv from 'dotenv';

// FlixFusion: env vars must be set BEFORE generateToken.js is imported,
// since it reads process.env.JWT_SECRET at call-time (not import-time,
// luckily — but we still load env first for clarity and safety).
before(() => {
  dotenv.config({ path: '.env.test' });
});

describe('generateToken', () => {
  test('produces a JWT that verifies with the same secret and contains the userId', async () => {
    const jwt = (await import('jsonwebtoken')).default;
    const { default: generateToken } = await import('../utils/generateToken.js');

    const token = generateToken('64f1a2b3c4d5e6f7a8b9c0d1');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    assert.equal(decoded.userId, '64f1a2b3c4d5e6f7a8b9c0d1');
    assert.ok(decoded.exp, 'token should have an expiry claim');
  });

  test('rejects verification with the wrong secret', async () => {
    const jwt = (await import('jsonwebtoken')).default;
    const { default: generateToken } = await import('../utils/generateToken.js');

    const token = generateToken('someUserId');

    assert.throws(() => jwt.verify(token, 'a-completely-different-secret'));
  });

  test('cookieOptions enables httpOnly and a sensible maxAge', async () => {
    const { cookieOptions } = await import('../utils/generateToken.js');

    assert.equal(cookieOptions.httpOnly, true);
    assert.ok(cookieOptions.maxAge > 0);
  });
});
