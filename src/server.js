const app = require('./app');

// Port is strictly hardcoded to 7002 as per the assignment requirements.
// Avoiding .env for the port to ensure it's always running on the required port.
const PORT = 7002;

app.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(`🚀 Razorpay Reimbursement API is LIVE!`);
  console.log(`📡 Port: ${PORT}`);
  console.log(`🌐 Base URL: http://localhost:${PORT}/rest`);
  console.log(`✅ Health Check: http://localhost:${PORT}/`);
  console.log(`===============================================`);
});
