const bcrypt = require('bcryptjs');
const pool = require('../src/config/db');

const CFO_EMAIL = 'cfo@org.com';
const CFO_PASSWORD = 'CFO#ORG@April2026';
const CFO_NAME = 'Chief Financial Officer';

async function seed() {
  try {
    console.log('Seeding CFO root account...');

    const existing = await pool.query('SELECT id FROM app_users WHERE email = $1', [CFO_EMAIL]);

    if (existing.rows.length > 0) {
      console.log('CFO account already exists. Skipping seed.');
      process.exit(0);
    }

    const passwordHash = await bcrypt.hash(CFO_PASSWORD, 10);

    await pool.query(
      `INSERT INTO app_users (name, email, password_hash, role) VALUES ($1, $2, $3, 'CFO')`,
      [CFO_NAME, CFO_EMAIL, passwordHash]
    );

    console.log('CFO account seeded successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
}

seed();

