
const userAccountService = require("./userAccount.service");

const canUpdateSavedReportFilter = async (userId) => {
  // Get user information from User Account Service
  const user = await userAccountService.getUserRole(userId);

  // Check whether user exists
  if (!user) {
    return {
      authorized: false,
      reason: "USER_NOT_FOUND"
    };
  }

  // Check user role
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
    user: user
  };
};

module.exports = {
  canUpdateSavedReportFilter
};