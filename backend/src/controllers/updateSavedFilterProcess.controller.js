const updateSavedFilterProcessService =
  require("../services/updateSavedFilterProcess.service");

// Update Saved Report Filter
const updateSavedReportFilter = async (req, res) => {
  try {
    const { userId, filterId } = req.params;
    const filterData = req.body;

    // Execute update process
    const result =
      await updateSavedFilterProcessService.updateSavedReportFilter({
        userId,
        filterId,
        filterData
      });

    return res.status(result.statusCode).json({
      success: result.success,
      message: result.message,
      ...(result.errors && { errors: result.errors }),
      ...(result.data && { data: result.data })
    });

  } catch (error) {
    console.error("Update Saved Filter Controller Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

module.exports = {
  updateSavedReportFilter
};