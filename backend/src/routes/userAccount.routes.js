
const express = require("express");
const router = express.Router();

const userAccountController = require("../controllers/userAccount.controller");

router.get("/:userId/role", userAccountController.getUserRole);

module.exports = router;