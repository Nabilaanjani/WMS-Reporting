const userAccountService = require("./userAccount.service");

// Authorization for Update Saved Report Filter
const canUpdateSavedReportFilter = async (userId) => {
  const user = await userAccountService.getUserRole(userId);

  if (!user) {
    return {
      authorized: false,
      reason: "USER_NOT_FOUND"
    };
  }

  const allowedRole = "Warehouse Supervisor";

  if (user.role !== allowedRole) {
    return {
      authorized: false,
      reason: "INSUFFICIENT_PERMISSION",
      userRole: user.role
    };
  }

  return {
    authorized: true,
    message: "User is authorized to update saved report filters",
    user
  };
};

// Authorization for Delete Saved Report Filter
const canDeleteSavedReportFilter = async (userId) => {
  const user = await userAccountService.getUserRole(userId);

  if (!user) {
    return {
      authorized: false,
      reason: "USER_NOT_FOUND"
    };
  }

  const allowedRole = "Warehouse Supervisor";

  if (user.role !== allowedRole) {
    return {
      authorized: false,
      reason: "INSUFFICIENT_PERMISSION",
      userRole: user.role
    };
  }

  return {
    authorized: true,
    message: "User is authorized to delete saved report filters",
    user
  };
};

module.exports = {
  canUpdateSavedReportFilter,
  canDeleteSavedReportFilter
};