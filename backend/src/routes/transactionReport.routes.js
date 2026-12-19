const express = require("express");
const router = express.Router();

const transactionReportController =
  require("../controllers/transactionReport.controller");

router.get(
  "/",
  transactionReportController.getTransactionReport
);

module.exports = router;