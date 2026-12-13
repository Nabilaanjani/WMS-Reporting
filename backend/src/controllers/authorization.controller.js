const authorizationService = require("../services/authorization.service");

const checkUpdatePermission = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!Number.isInteger(Number(userId)) || Number(userId) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID"
      });
    }

    const result =
      await authorizationService.canUpdateSavedReportFilter(userId);

    if (result.reason === "USER_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "User not found",
        data: result
      });
    }

    if (!result.authorized) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
        data: result
      });
    }

    return res.status(200).json({
      success: true,
      message: "Access granted",
      data: result
    });

  } catch (error) {
    console.error("Authorization error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

module.exports = {
  checkUpdatePermission
};