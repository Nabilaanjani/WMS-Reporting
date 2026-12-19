const inventoryReportService =
  require("../services/inventoryReport.service");

// Get all inventory report data
const getInventoryReport = async (req, res) => {
  try {
    const data =
      await inventoryReportService.getInventoryReport();

    const summary =
      await inventoryReportService.getInventorySummary();

    return res.status(200).json({
      statusCode: 200,
      success: true,
      message: "Inventory report retrieved successfully",
      summary: summary,
      data: data
    });

  } catch (error) {
    console.error("Get Inventory Report Error:", error);

    return res.status(500).json({
      statusCode: 500,
      success: false,
      message: "Failed to retrieve inventory report"
    });
  }
};

module.exports = {
  getInventoryReport
};