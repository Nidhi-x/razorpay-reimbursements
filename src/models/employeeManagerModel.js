const pool = require('../config/db');

async function assign(employeeId, managerId) {
  const result = await pool.query(
    `INSERT INTO app_employee_manager_map (employee_id, manager_id)
     VALUES ($1, $2)
     ON CONFLICT (employee_id) DO UPDATE SET manager_id = EXCLUDED.manager_id
     RETURNING employee_id, manager_id`,
    [employeeId, managerId]
  );
  return result.rows[0];
}

async function remove(employeeId, managerId) {
  const result = await pool.query(
    `DELETE FROM app_employee_manager_map WHERE employee_id = $1 AND manager_id = $2 RETURNING employee_id`,
    [employeeId, managerId]
  );
  return result.rows[0] || null;
}

async function getManagerOf(employeeId) {
  const result = await pool.query(
    'SELECT manager_id FROM app_employee_manager_map WHERE employee_id = $1',
    [employeeId]
  );
  return result.rows[0]?.manager_id || null;
}

async function isSubordinateOf(employeeId, managerId) {
  const result = await pool.query(
    'SELECT 1 FROM app_employee_manager_map WHERE employee_id = $1 AND manager_id = $2',
    [employeeId, managerId]
  );
  return result.rows.length > 0;
}

async function getEmployeeIdsUnder(managerId) {
  const result = await pool.query(
    'SELECT employee_id FROM app_employee_manager_map WHERE manager_id = $1',
    [managerId]
  );
  return result.rows.map((r) => r.employee_id);
}

module.exports = { assign, remove, getManagerOf, isSubordinateOf, getEmployeeIdsUnder };
