
const userAccountService = require("../services/userAccount.service");

const getUserRole = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!Number.isInteger(Number(userId)) || Number(userId) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID"
      });
    }

    const user = await userAccountService.getUserRole(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "User role retrieved successfully",
      data: user
    });

  } catch (error) {
    console.error("Get user role error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

module.exports = {
  getUserRole
};