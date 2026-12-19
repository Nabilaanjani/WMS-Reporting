const express = require("express");
const router = express.Router();

const savedReportFilterController =
  require("../controllers/savedReportFilter.controller");

// Get all saved report filters
router.get("/", savedReportFilterController.getAllSavedFilters);

// Get saved report filter by ID
router.get("/:filterId", savedReportFilterController.getSavedFilterById);

// Create new saved report filter
router.post("/:userId", savedReportFilterController.createSavedFilter);

// Delete saved report filter
router.delete(
  "/:filterId/:userId",
  savedReportFilterController.deleteSavedFilter
);

module.exports = router;