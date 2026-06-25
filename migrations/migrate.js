const pool = require('../src/config/db');

const MIGRATION_SQL = `
CREATE TABLE IF NOT EXISTS app_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(10) NOT NULL DEFAULT 'EMP' CHECK (role IN ('EMP', 'RM', 'APE', 'CFO')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS app_employee_manager_map (
  employee_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  manager_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  PRIMARY KEY (employee_id)
);

CREATE TABLE IF NOT EXISTS app_reimbursements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  rm_status VARCHAR(10) NOT NULL DEFAULT 'PENDING' CHECK (rm_status IN ('PENDING', 'APPROVED', 'REJECTED')),
  ape_status VARCHAR(10) NOT NULL DEFAULT 'PENDING' CHECK (ape_status IN ('PENDING', 'APPROVED', 'REJECTED')),
  ape_id UUID REFERENCES app_users(id),
  final_status VARCHAR(10) NOT NULL DEFAULT 'PENDING' CHECK (final_status IN ('PENDING', 'APPROVED', 'REJECTED')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_app_reimbursements_employee_id ON app_reimbursements(employee_id);
CREATE INDEX IF NOT EXISTS idx_app_employee_manager_manager_id ON app_employee_manager_map(manager_id);
`;

async function migrate() {
  try {
    console.log('Running migrations...');
    await pool.query(MIGRATION_SQL);
    console.log('Migrations completed successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
}

migrate();


