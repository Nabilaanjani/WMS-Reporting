const express = require("express");
const router = express.Router();

const filterValidationController =
  require("../controllers/filterValidation.controller");

router.post(
  "/",
  filterValidationController.validateSavedFilter
);

module.exports = router;