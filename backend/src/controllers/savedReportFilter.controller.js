const savedReportFilterService = require("../services/savedReportFilter.service");
const filterValidationService = require("../services/filterValidation.service");
const deleteSavedReportFilterProcess = require("../services/deleteSavedReportFilter.process.service");

// Get all saved report filters
const getAllSavedFilters = async (req, res) => {
  try {
    const filters =
      await savedReportFilterService.getAllSavedFilters();

    return res.status(200).json({
      success: true,
      message: "Saved report filters retrieved successfully",
      data: filters
    });

  } catch (error) {
    console.error("Get saved filters error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Get saved report filter by ID
const getSavedFilterById = async (req, res) => {
  try {
    const filterId = Number(req.params.filterId);

    if (!Number.isInteger(filterId) || filterId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid filter ID"
      });
    }

    const filter =
      await savedReportFilterService.getSavedFilterById(filterId);

    if (!filter) {
      return res.status(404).json({
        success: false,
        message: "Saved report filter not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Saved report filter retrieved successfully",
      data: filter
    });

  } catch (error) {
    console.error("Get saved filter detail error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Create new saved report filter
const createSavedFilter = async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    const filterData = req.body;

    // Validate user ID
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID"
      });
    }

    // Validate request body
    if (
      !filterData ||
      typeof filterData !== "object" ||
      Array.isArray(filterData)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid request body"
      });
    }

    // Validate input data types
    if (
      typeof filterData.filter_name !== "string" ||
      (filterData.item_name != null &&
        typeof filterData.item_name !== "string")
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid filter data"
      });
    }

    // Normalize empty item name
    filterData.item_name =
      filterData.item_name?.trim() || null;

    // Validate filter data
    const validation =
      await filterValidationService.validateSavedFilter(filterData);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: "Filter validation failed",
        errors: validation.errors
      });
    }

    // Save new filter
    const newFilter =
      await savedReportFilterService.createSavedFilter(
        filterData,
        userId
      );

    return res.status(201).json({
      success: true,
      message: "Saved report filter created successfully",
      data: newFilter
    });

  } catch (error) {
    console.error("Create saved filter error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Delete saved report filter
const deleteSavedFilter = async (req, res) => {
  const result =
    await deleteSavedReportFilterProcess.deleteSavedReportFilter({
      filterId: req.params.filterId,
      userId: req.params.userId
    });

  return res.status(result.statusCode).json(result);
};

// Export functions
module.exports = {
  getAllSavedFilters,
  getSavedFilterById,
  createSavedFilter,
  deleteSavedFilter
};