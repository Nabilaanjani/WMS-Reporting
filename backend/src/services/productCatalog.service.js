const db = require("../config/db");

const getAllProducts = async () => {
  const [rows] = await db.query(
    `SELECT product_id, product_name
     FROM products
     ORDER BY product_id ASC`
  );

  return rows;
};

module.exports = {
  getAllProducts
};