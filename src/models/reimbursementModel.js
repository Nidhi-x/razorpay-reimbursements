const pool = require('../config/db');

async function create({ employeeId, title, description, amount }) {
  const result = await pool.query(
    `INSERT INTO app_reimbursements (employee_id, title, description, amount)
     VALUES ($1, $2, $3, $4)
     RETURNING id, employee_id, title, description, amount, rm_status, ape_status, final_status, created_at`,
    [employeeId, title, description, amount]
  );
  return result.rows[0];
}

async function findById(id) {
  const result = await pool.query('SELECT * FROM app_reimbursements WHERE id = $1', [id]);
  return result.rows[0] || null;
}

// EMP view: their own reimbursements, final_status shown as "status"
async function listForEmployee(employeeId) {
  const result = await pool.query(
    `SELECT title, description, amount, final_status AS status
     FROM app_reimbursements WHERE employee_id = $1 ORDER BY created_at DESC`,
    [employeeId]
  );
  return result.rows;
}

// RM view: PENDING reimbursements from their direct reports
async function listPendingForManager(managerId) {
  const result = await pool.query(
    `SELECT r.title, r.description, r.amount, r.rm_status AS status
     FROM app_reimbursements r
     JOIN app_employee_manager_map m ON m.employee_id = r.employee_id
     WHERE m.manager_id = $1 AND r.rm_status = 'PENDING'
     ORDER BY r.created_at ASC`,
    [managerId]
  );
  return result.rows;
}

// APE view: RM-approved, still pending at APE level
async function listPendingForApe() {
  const result = await pool.query(
    `SELECT title, description, amount, ape_status AS status
     FROM app_reimbursements
     WHERE rm_status = 'APPROVED' AND ape_status = 'PENDING'
     ORDER BY created_at ASC`
  );
  return result.rows;
}

// CFO view: already approved by APE (i.e. fully approved on the payable side)
async function listApprovedByApe() {
  const result = await pool.query(
    `SELECT title, description, amount, final_status AS status
     FROM app_reimbursements
     WHERE ape_status = 'APPROVED'
     ORDER BY created_at DESC`
  );
  return result.rows;
}

async function listForSpecificEmployee(employeeId) {
  const result = await pool.query(
    `SELECT title, description, amount, final_status AS status
     FROM app_reimbursements WHERE employee_id = $1 ORDER BY created_at DESC`,
    [employeeId]
  );
  return result.rows;
}

async function updateRmDecision(id, status) {
  const result = await pool.query(
    `UPDATE app_reimbursements
     SET rm_status = $1, updated_at = NOW()
     WHERE id = $2
     RETURNING *`,
    [status, id]
  );
  return result.rows[0];
}

async function updateApeDecision(id, status, apeId) {
  const result = await pool.query(
    `UPDATE app_reimbursements
     SET ape_status = $1, ape_id = $2, updated_at = NOW()
     WHERE id = $3
     RETURNING *`,
    [status, apeId, id]
  );
  return result.rows[0];
}

async function updateFinalStatus(id, status) {
  const result = await pool.query(
    `UPDATE app_reimbursements SET final_status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
    [status, id]
  );
  return result.rows[0];
}

module.exports = {
  create,
  findById,
  listForEmployee,
  listPendingForManager,
  listPendingForApe,
  listApprovedByApe,
  listForSpecificEmployee,
  updateRmDecision,
  updateApeDecision,
  updateFinalStatus,
};
