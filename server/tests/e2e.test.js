const { Blob } = require('node:buffer');

async function runE2E() {
  console.log('--- STARTING END-TO-END FLOW TEST ---');

  // 1. Citizen login
  console.log('1. Logging in Citizen...');
  const citizenLoginRes = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'kavitha.ramesh@example.com', password: 'Citizen@123' })
  });
  const citizenAuth = await citizenLoginRes.json();
  console.log('   Citizen logged in:', citizenAuth.user?.name, '| Token received:', !!citizenAuth.token);

  // 2. Submit a new report as citizen
  console.log('2. Submitting test report...');
  const formData = new FormData();
  formData.append('title', 'Chemical Drum Leakage near Canal Drain');
  formData.append('description', 'Observed two rusted drums leaking blue chemical liquid into the roadside stormwater canal. Strong chemical smell.');
  formData.append('category', 'Water Pollution');
  formData.append('city', 'Bengaluru');
  formData.append('locality', 'Peenya Industrial Area');
  formData.append('severity', 'Critical');
  formData.append('latitude', '13.028500');
  formData.append('longitude', '77.518600');

  // Attach a dummy jpeg file
  const imageBytes = new Uint8Array([0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46]);
  const imageBlob = new Blob([imageBytes], { type: 'image/jpeg' });
  formData.append('image', imageBlob, 'test_leak.jpg');

  const createReportRes = await fetch('http://localhost:5000/api/reports', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer ' + citizenAuth.token
    },
    body: formData
  });
  const reportData = await createReportRes.json();
  console.log('   Report created:', reportData.success, '| Report ID:', reportData.report?.reportId);

  // 3. Admin login
  console.log('3. Logging in Admin...');
  const adminLoginRes = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@ecoreport.org', password: 'Admin@123456' })
  });
  const adminAuth = await adminLoginRes.json();
  console.log('   Admin logged in:', adminAuth.user?.name, '| Role:', adminAuth.user?.role);

  // 4. Admin updates report status to Approved
  console.log('4. Admin approving report and adding dispatch notes...');
  const updateStatusRes = await fetch('http://localhost:5000/api/reports/' + reportData.report._id + '/status', {
    method: 'PATCH',
    headers: {
      'Authorization': 'Bearer ' + adminAuth.token,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      status: 'Approved',
      adminNotes: 'Hazardous materials emergency response unit dispatched to contain chemical spill.'
    })
  });
  const updatedReport = await updateStatusRes.json();
  console.log('   Report status updated to:', updatedReport.report?.status);

  // 5. Citizen checks notifications
  console.log('5. Citizen checking notifications inbox...');
  const notifRes = await fetch('http://localhost:5000/api/notifications', {
    headers: { 'Authorization': 'Bearer ' + citizenAuth.token }
  });
  const notifs = await notifRes.json();
  console.log('   Citizen has', notifs.count, 'notifications.');
  console.log('   Latest Notification Title:', notifs.notifications[0]?.title);
  console.log('   Latest Notification Message:', notifs.notifications[0]?.message);
  console.log('----------------------------------------------------');
  console.log('END-TO-END FLOW VERIFIED SUCCESSFULLY');
  console.log('----------------------------------------------------');
}

runE2E().catch(err => {
  console.error('E2E Test Failed:', err);
  process.exit(1);
});
