const reimbursementModel = require('../models/reimbursementModel');
const employeeManagerModel = require('../models/employeeManagerModel');

class ReimbursementService {
  async raise({ employeeId, title, description, amount }) {
    return reimbursementModel.create({ employeeId, title, description, amount });
  }

  async getForRole(user) {
    switch (user.role) {
      case 'EMP':
        return reimbursementModel.listForEmployee(user.id);
      case 'RM':
        return reimbursementModel.listPendingForManager(user.id);
      case 'APE':
        return reimbursementModel.listPendingForApe();
      case 'CFO':
        return reimbursementModel.listApprovedByApe();
      default:
        return [];
    }
  }

  async getForSubordinate(requestingUser, targetEmployeeId) {
    // Only allowed if targetEmployeeId is an EMP and reports (directly) to requestingUser
    const isSubordinate = await employeeManagerModel.isSubordinateOf(
      targetEmployeeId,
      requestingUser.id
    );

    if (!isSubordinate) {
      return null; // controller will translate this into a 403/404
    }

    return reimbursementModel.listForSpecificEmployee(targetEmployeeId);
  }

  // Central place where the approval state machine lives.
  // RM and APE decisions are independent; CFO can override at either stage.
  async applyDecision({ reimbursementId, decidingUser, status }) {
    const reimbursement = await reimbursementModel.findById(reimbursementId);
    if (!reimbursement) {
      return { error: 'NOT_FOUND' };
    }

    if (decidingUser.role === 'RM') {
      const isManagerOfOwner = await employeeManagerModel.isSubordinateOf(
        reimbursement.employee_id,
        decidingUser.id
      );
      if (!isManagerOfOwner) {
        return { error: 'FORBIDDEN' };
      }
      if (reimbursement.rm_status !== 'PENDING') {
        return { error: 'ALREADY_DECIDED' };
      }
      const updated = await reimbursementModel.updateRmDecision(reimbursementId, status);
      return this._recomputeFinal(updated);
    }

    if (decidingUser.role === 'APE') {
      if (reimbursement.rm_status !== 'APPROVED') {
        return { error: 'RM_PENDING' };
      }
      if (reimbursement.ape_status !== 'PENDING') {
        return { error: 'ALREADY_DECIDED' };
      }
      const updated = await reimbursementModel.updateApeDecision(
        reimbursementId,
        status,
        decidingUser.id
      );
      return this._recomputeFinal(updated);
    }

    if (decidingUser.role === 'CFO') {
      // CFO can approve/reject at the final stage, treated as overriding the APE stage
      const updated = await reimbursementModel.updateApeDecision(
        reimbursementId,
        status,
        decidingUser.id
      );
      return this._recomputeFinal(updated);
    }

    return { error: 'FORBIDDEN' };
  }

  async _recomputeFinal(reimbursement) {
    let finalStatus = 'PENDING';

    if (reimbursement.rm_status === 'REJECTED' || reimbursement.ape_status === 'REJECTED') {
      finalStatus = 'REJECTED';
    } else if (reimbursement.rm_status === 'APPROVED' && reimbursement.ape_status === 'APPROVED') {
      finalStatus = 'APPROVED';
    }

    const updated = await reimbursementModel.updateFinalStatus(reimbursement.id, finalStatus);
    return { data: updated };
  }
}

module.exports = new ReimbursementService();
