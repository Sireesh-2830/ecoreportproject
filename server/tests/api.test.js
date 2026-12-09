const test = require('node:test');
const assert = require('node:assert');
const { app, startServer } = require('../src/server');

const { disconnectDB } = require('../src/config/db');

let serverInstance;
let baseUrl;

test.before(async () => {
  serverInstance = await startServer();
  const address = serverInstance.address();
  baseUrl = `http://localhost:${address.port}`;
});

test.after(async () => {
  if (serverInstance) {
    serverInstance.close();
  }
  await disconnectDB();
  process.exit(0);
});

test('GET /api/health should return ok and db connected status', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.strictEqual(res.status, 200);
  const data = await res.json();
  assert.strictEqual(data.status, 'ok');
  assert.strictEqual(data.db, 'connected');
  assert.ok(data.time);
});

test('GET /api/reports/public/stats should return platform statistics', async () => {
  const res = await fetch(`${baseUrl}/api/reports/public/stats`);
  assert.strictEqual(res.status, 200);
  const data = await res.json();
  assert.strictEqual(data.success, true);
  assert.ok(data.stats.totalReports >= 0);
  assert.ok(Array.isArray(data.recentReports));
});

test('POST /api/auth/login should authenticate seeded admin', async () => {
  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@ecoreport.org',
      password: 'Admin@123456'
    })
  });

  assert.strictEqual(res.status, 200);
  const data = await res.json();
  assert.strictEqual(data.success, true);
  assert.strictEqual(data.user.role, 'admin');
  assert.ok(data.token);
});

test('POST /api/auth/login should authenticate seeded client', async () => {
  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'kavitha.ramesh@example.com',
      password: 'Citizen@123'
    })
  });

  assert.strictEqual(res.status, 200);
  const data = await res.json();
  assert.strictEqual(data.success, true);
  assert.strictEqual(data.user.role, 'client');
  assert.ok(data.token);
});

test('GET /api/admin/dashboard should deny access to unauthenticated requests', async () => {
  const res = await fetch(`${baseUrl}/api/admin/dashboard`);
  assert.strictEqual(res.status, 401);
});
