const express = require("express");
const router = express.Router();

const updateSavedFilterProcessController =
  require("../controllers/updateSavedFilterProcess.controller");

// Update Saved Report Filter
router.put(
  "/:userId/:filterId",
  updateSavedFilterProcessController.updateSavedReportFilter
);

module.exports = router;