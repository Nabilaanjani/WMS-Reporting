const express = require("express");
const router = express.Router();

const authorizationController =
  require("../controllers/authorization.controller");

router.get(
  "/update-saved-filter/:userId",
  authorizationController.checkUpdatePermission
);

module.exports = router;