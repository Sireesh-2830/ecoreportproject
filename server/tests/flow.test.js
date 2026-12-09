const test = require('node:test');
const assert = require('node:assert');
const { startServer } = require('../src/server');
const { disconnectDB } = require('../src/config/db');

let serverInstance;
let baseUrl;

test.before(async () => {
  serverInstance = await startServer();
  const address = serverInstance.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
});

test.after(async () => {
  if (serverInstance) {
    serverInstance.close();
  }
  await disconnectDB();
});

test('Integration Flow: register -> login -> create report -> admin status change -> notification', async () => {
  // 1. Health check
  const healthRes = await fetch(`${baseUrl}/api/health`);
  assert.strictEqual(healthRes.status, 200);
  const healthData = await healthRes.json();
  assert.strictEqual(healthData.status, 'ok');
  assert.strictEqual(healthData.db, 'connected');
  assert.ok(healthData.time);

  // 2. Citizen Register
  const testEmail = `test.citizen.${Date.now()}@example.com`;
  const regRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Ramesh Gowda',
      email: testEmail,
      password: 'Citizen@123',
      confirmPassword: 'Citizen@123',
      city: 'Bengaluru',
      phone: '+91 98450 99887'
    })
  });
  assert.strictEqual(regRes.status, 201);
  const regData = await regRes.json();
  assert.strictEqual(regData.success, true);
  assert.ok(regData.token);
  assert.strictEqual(regData.user.role, 'client');

  // 3. Citizen Login
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: testEmail,
      password: 'Citizen@123'
    })
  });
  assert.strictEqual(loginRes.status, 200);
  const loginData = await loginRes.json();
  assert.strictEqual(loginData.success, true);
  const citizenToken = loginData.token;
  assert.ok(citizenToken);

  // 4. Create Issue Report with image
  const formData = new FormData();
  formData.append('title', 'Stormwater Drain Clogged near 100ft Road');
  formData.append('description', 'Solid debris and plastic bags blocking the main stormwater inlet before rains.');
  formData.append('category', 'Open Drains');
  formData.append('city', 'Bengaluru');
  formData.append('locality', 'Indiranagar');
  formData.append('severity', 'High');
  formData.append('latitude', '12.9783');
  formData.append('longitude', '77.6408');

  // 1x1 dummy JPEG byte sequence
  const dummyJpegBytes = new Uint8Array([0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00, 0xFF, 0xDB, 0x00, 0x43, 0x00, 0xFF, 0xD9]);
  const blob = new Blob([dummyJpegBytes], { type: 'image/jpeg' });
  formData.append('image', blob, 'drain_clog.jpg');

  const createReportRes = await fetch(`${baseUrl}/api/reports`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${citizenToken}`
    },
    body: formData
  });
  assert.strictEqual(createReportRes.status, 201);
  const createReportData = await createReportRes.json();
  assert.strictEqual(createReportData.success, true);
  assert.strictEqual(createReportData.pointsAwarded, 50);
  assert.strictEqual(createReportData.rewardPoints, 50);
  const createdReport = createReportData.report;
  assert.ok(createdReport._id);
  assert.ok(createdReport.reportId);
  assert.strictEqual(createdReport.status, 'Submitted');
  assert.ok(createdReport.imageUrl);

  // 5. Admin Login
  const adminLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@ecoreport.org',
      password: 'Admin@123456'
    })
  });
  assert.strictEqual(adminLoginRes.status, 200);
  const adminData = await adminLoginRes.json();
  assert.strictEqual(adminData.user.role, 'admin');
  const adminToken = adminData.token;

  // 6. Admin advances report status to In Progress
  const statusUpdateRes = await fetch(`${baseUrl}/api/reports/${createdReport._id}/status`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${adminToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      status: 'In Progress',
      adminNotes: 'BBMP Stormwater Drain Maintenance squad dispatched with suction unit.',
      severity: 'High'
    })
  });
  assert.strictEqual(statusUpdateRes.status, 200);
  const statusUpdateData = await statusUpdateRes.json();
  assert.strictEqual(statusUpdateData.success, true);
  assert.strictEqual(statusUpdateData.report.status, 'In Progress');

  // 7. Verify notification generated for citizen
  const notifRes = await fetch(`${baseUrl}/api/notifications`, {
    headers: {
      Authorization: `Bearer ${citizenToken}`
    }
  });
  assert.strictEqual(notifRes.status, 200);
  const notifData = await notifRes.json();
  assert.strictEqual(notifData.success, true);
  assert.ok(Array.isArray(notifData.notifications));
  const statusNotif = notifData.notifications.find(n => n.reportId === createdReport._id);
  assert.ok(statusNotif, 'Expected notification referencing the updated report');

  // 8. Admin resolves report -> awards +100 bonus EcoPoints (total 150)
  const resolveRes = await fetch(`${baseUrl}/api/reports/${createdReport._id}/status`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${adminToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      status: 'Resolved',
      adminNotes: 'Stormwater drain cleared and inlet grate secured.'
    })
  });
  assert.strictEqual(resolveRes.status, 200);

  // 9. Citizen views rewards overview -> 150 EcoPoints, Participation certificate unlocked
  const rewardsRes = await fetch(`${baseUrl}/api/rewards/overview`, {
    headers: { Authorization: `Bearer ${citizenToken}` }
  });
  assert.strictEqual(rewardsRes.status, 200);
  const rewardsData = await rewardsRes.json();
  assert.strictEqual(rewardsData.summary.rewardPoints, 150);
  const participationCert = rewardsData.certificates.find(c => c.id === 'cert-participation');
  assert.strictEqual(participationCert?.unlocked, true);

  // 10. Citizen plants 1 native tree for 150 EcoPoints -> balance becomes 0, treesPlanted becomes 1
  const plantRes = await fetch(`${baseUrl}/api/rewards/plant-tree`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${citizenToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      species: 'Honge (Pongamia)',
      ward: 'Lalbagh East Ward Belt'
    })
  });
  assert.strictEqual(plantRes.status, 201);
  const plantData = await plantRes.json();
  assert.strictEqual(plantData.userStats.rewardPoints, 0);
  assert.strictEqual(plantData.userStats.treesPlanted, 1);

  // 11. Attempting to redeem a coupon with 0 points should fail cleanly with 400
  const insufficientRes = await fetch(`${baseUrl}/api/rewards/redeem`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${citizenToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ itemId: 'coupon-local-50' })
  });
  assert.strictEqual(insufficientRes.status, 400);
});
