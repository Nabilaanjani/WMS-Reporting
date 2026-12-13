const express = require("express");
const router = express.Router();

const productCatalogController = require("../controllers/productCatalog.controller");

router.get("/", productCatalogController.getAllProducts);

module.exports = router;