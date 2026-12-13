const express = require("express");
const router = express.Router();

const activityLogController =
  require("../controllers/activityLog.controller");

// Get all activity logs
router.get("/", activityLogController.getAllActivityLogs);

module.exports = router;