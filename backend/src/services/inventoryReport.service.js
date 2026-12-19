const db = require("../config/db");

// Get all inventory report data
const getInventoryReport = async () => {
  const [rows] = await db.query(
    `SELECT
        i.inventory_id,
        p.product_id,
        p.product_name,
        i.stock_quantity,
        i.minimum_stock,
        i.warehouse_location,
        CASE
            WHEN i.stock_quantity <= i.minimum_stock
            THEN 'Low Stock'
            ELSE 'Normal'
        END AS stock_status,
        i.last_updated
     FROM inventory i
     INNER JOIN products p
        ON i.product_id = p.product_id
     ORDER BY p.product_name ASC`
  );

  return rows;
};

// Get inventory report summary
const getInventorySummary = async () => {
  const [rows] = await db.query(
    `SELECT
        COUNT(*) AS total_products,
        COALESCE(SUM(stock_quantity), 0) AS total_stock,
        SUM(
            CASE
                WHEN stock_quantity <= minimum_stock
                THEN 1
                ELSE 0
            END
        ) AS low_stock_items,
        SUM(
            CASE
                WHEN stock_quantity > minimum_stock
                THEN 1
                ELSE 0
            END
        ) AS normal_stock_items
     FROM inventory`
  );

  return rows[0];
};

module.exports = {
  getInventoryReport,
  getInventorySummary
};