const pool = require('../config/db');

const ALLOWED_ROLES = ['EMP', 'RM', 'APE', 'CFO'];

async function findByEmail(email) {
  const result = await pool.query('SELECT * FROM app_users WHERE email = $1', [email]);
  return result.rows[0] || null;
}

async function findById(id) {
  const result = await pool.query('SELECT id, name, email, role FROM app_users WHERE id = $1', [id]);
  return result.rows[0] || null;
}

async function createUser({ name, email, passwordHash, role = 'EMP' }) {
  const result = await pool.query(
    `INSERT INTO app_users (name, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role`,
    [name, email, passwordHash, role]
  );
  return result.rows[0];
}

async function updateRole(userId, role) {
  const result = await pool.query(
    `UPDATE app_users SET role = $1 WHERE id = $2 RETURNING id, name, email, role`,
    [role, userId]
  );
  return result.rows[0] || null;
}

async function listAll() {
  const result = await pool.query('SELECT id AS "userId", name, email, role FROM app_users ORDER BY created_at');
  return result.rows;
}

async function listByRoles(roles) {
  const result = await pool.query(
    'SELECT id AS "userId", name, email, role FROM app_users WHERE role = ANY($1) ORDER BY created_at',
    [roles]
  );
  return result.rows;
}

async function listEmployeesUnderManager(managerId) {
  const result = await pool.query(
    `SELECT u.id AS "userId", u.name, u.email, u.role
     FROM app_users u
     JOIN app_employee_manager_map m ON m.employee_id = u.id
     WHERE m.manager_id = $1
     ORDER BY u.created_at`,
    [managerId]
  );
  return result.rows;
}

module.exports = {
  ALLOWED_ROLES,
  findByEmail,
  findById,
  createUser,
  updateRole,
  listAll,
  listByRoles,
  listEmployeesUnderManager,
};
