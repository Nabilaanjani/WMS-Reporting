const productCatalogService = require("../services/productCatalog.service");

const getAllProducts = async (req, res) => {
  try {
    const products = await productCatalogService.getAllProducts();

    return res.status(200).json({
      success: true,
      message: "Products retrieved successfully",
      data: products
    });

  } catch (error) {
    console.error("Get products error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

module.exports = {
  getAllProducts
};