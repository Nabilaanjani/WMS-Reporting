const transactionReportService =
  require("../services/transactionReport.service");

const getTransactionReport = async (req, res) => {
  try {
    const {
      date_from,
      date_to,
      item_name,
      transaction_type
    } = req.query;

    // Validate date format
    const isValidDate = (date) => {
      if (!date) return true;

      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
      }

      const parsed = new Date(`${date}T00:00:00Z`);

      return (
        !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === date
      );
    };

    if (!isValidDate(date_from) || !isValidDate(date_to)) {
      return res.status(400).json({
        statusCode: 400,
        success: false,
        message: "Invalid date format. Use YYYY-MM-DD."
      });
    }

    if (date_from && date_to && date_from > date_to) {
      return res.status(400).json({
        statusCode: 400,
        success: false,
        message: "Date From cannot be later than Date To."
      });
    }

    const allowedTypes = ["All", "Inbound", "Outbound"];

    if (
      transaction_type &&
      !allowedTypes.includes(transaction_type)
    ) {
      return res.status(400).json({
        statusCode: 400,
        success: false,
        message: "Invalid transaction type."
      });
    }

    const filters = {
      date_from,
      date_to,
      item_name,
      transaction_type
    };

    const data =
      await transactionReportService.getTransactionReport(filters);

    const summary =
      await transactionReportService.getTransactionSummary(filters);

    return res.status(200).json({
      statusCode: 200,
      success: true,
      message: "Transaction report retrieved successfully",
      appliedFilters: {
        date_from: date_from || null,
        date_to: date_to || null,
        item_name: item_name || null,
        transaction_type: transaction_type || "All"
      },
      summary,
      data
    });

  } catch (error) {
    console.error("Get Transaction Report Error:", error);

    return res.status(500).json({
      statusCode: 500,
      success: false,
      message: "Failed to retrieve transaction report"
    });
  }
};

module.exports = {
  getTransactionReport
};