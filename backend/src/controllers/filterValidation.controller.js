const filterValidationService =
  require("../services/filterValidation.service");

const validateSavedFilter = async (req, res) => {
  try {
    const validation =
      await filterValidationService.validateSavedFilter(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Filter validation failed",
        errors: validation.errors
      });
    }

    return res.status(200).json({
      success: true,
      message: "Filter validation successful",
      data: {
        isValid: true
      }
    });

  } catch (error) {
    console.error("Filter validation error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

module.exports = {
  validateSavedFilter
};