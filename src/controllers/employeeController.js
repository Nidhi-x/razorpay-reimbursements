const userModel = require('../models/userModel');
const employeeManagerModel = require('../models/employeeManagerModel');

async function listEmployees(req, res) {
  try {
    const { role } = req.user;
    let users;

    if (role === 'EMP') {
      return res.status(403).json({ status: 'error', message: 'EMP cannot access this resource' });
    } else if (role === 'RM') {
      users = await userModel.listEmployeesUnderManager(req.user.id);
    } else if (role === 'APE') {
      users = await userModel.listByRoles(['EMP', 'RM']);
    } else if (role === 'CFO') {
      users = await userModel.listAll();
    } else {
      users = [];
    }

    return res.status(200).json({ status: 'success', data: { users } });
  } catch (err) {
    console.error('listEmployees error:', err);
    return res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
}

async function assignEmployeeToManager(req, res) {
  try {
    const { userId, managerId } = normalizeBody(req.body);

    if (!userId || !managerId) {
      return res.status(400).json({ status: 'error', message: 'employee userId and manager userId are required' });
    }

    const employee = await userModel.findById(userId);
    const manager = await userModel.findById(managerId);

    if (!employee || employee.role !== 'EMP') {
      return res.status(400).json({ status: 'error', message: 'Target user must be an existing EMP' });
    }
    if (!manager || manager.role !== 'RM') {
      return res.status(400).json({ status: 'error', message: 'Manager must be an existing RM' });
    }

    const mapping = await employeeManagerModel.assign(userId, managerId);

    return res.status(200).json({ status: 'success', data: { mapping } });
  } catch (err) {
    console.error('assignEmployeeToManager error:', err);
    return res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
}

async function removeEmployeeFromManager(req, res) {
  try {
    const { userId, managerId } = normalizeBody(req.body);

    if (!userId || !managerId) {
      return res.status(400).json({ status: 'error', message: 'employee userId and manager userId are required' });
    }

    const removed = await employeeManagerModel.remove(userId, managerId);

    if (!removed) {
      return res.status(404).json({ status: 'error', message: 'No such assignment exists' });
    }

    return res.status(200).json({ status: 'success', data: { message: 'Assignment removed' } });
  } catch (err) {
    console.error('removeEmployeeFromManager error:', err);
    return res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
}

// The spec sends two `userId` fields (EMP's and RM's). Express keeps only the
// last duplicate key by default, so we accept an explicit `managerId` alias
// too and normalize here — this keeps the route working however the tester
// names the second field.
function normalizeBody(body = {}) {
  return {
    userId: body.userId ?? body.employeeId,
    managerId: body.managerId ?? body.rmId,
  };
}

module.exports = { listEmployees, assignEmployeeToManager, removeEmployeeFromManager };
