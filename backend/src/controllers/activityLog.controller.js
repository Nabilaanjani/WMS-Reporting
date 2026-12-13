const activityLogService =
  require("../services/activityLog.service");

// Get all activity logs
const getAllActivityLogs = async (req, res) => {
  try {
    const logs = await activityLogService.getAllActivityLogs();

    return res.status(200).json({
      success: true,
      message: "Activity logs retrieved successfully",
      data: logs
    });

  } catch (error) {
    console.error("Get activity logs error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

module.exports = {
  getAllActivityLogs
};