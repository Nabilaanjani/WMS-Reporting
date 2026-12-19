const express = require("express");
const router = express.Router();

const inventoryReportController =
  require("../controllers/inventoryReport.controller");

// Get inventory report
router.get(
  "/",
  inventoryReportController.getInventoryReport
);

module.exports = router;