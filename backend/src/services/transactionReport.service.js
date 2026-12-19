const db = require("../config/db");

// Build transaction filter conditions
const buildFilterConditions = (filters = {}) => {
  const conditions = [];
  const params = [];

  if (filters.date_from) {
    conditions.push("DATE(t.transaction_date) >= ?");
    params.push(filters.date_from);
  }

  if (filters.date_to) {
    conditions.push("DATE(t.transaction_date) <= ?");
    params.push(filters.date_to);
  }

  if (filters.item_name) {
    conditions.push("p.product_name LIKE ?");
    params.push(`%${filters.item_name}%`);
  }

  if (
    filters.transaction_type &&
    filters.transaction_type !== "All"
  ) {
    conditions.push("t.transaction_type = ?");
    params.push(filters.transaction_type);
  }

  const whereClause =
    conditions.length > 0
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

  return { whereClause, params };
};

// Get transaction report data
const getTransactionReport = async (filters = {}) => {
  const { whereClause, params } =
    buildFilterConditions(filters);

  const [rows] = await db.query(
    `SELECT
        t.transaction_id,
        p.product_id,
        p.product_name,
        t.transaction_type,
        t.quantity,
        t.transaction_date,
        t.reference_number,
        t.notes,
        t.created_at
     FROM transactions t
     INNER JOIN products p
        ON t.product_id = p.product_id
     ${whereClause}
     ORDER BY t.transaction_date DESC`,
    params
  );

  return rows;
};

// Get transaction report summary
const getTransactionSummary = async (filters = {}) => {
  const { whereClause, params } =
    buildFilterConditions(filters);

  const [rows] = await db.query(
    `SELECT
        COUNT(*) AS total_transactions,

        COALESCE(
            SUM(
                CASE
                    WHEN t.transaction_type = 'Inbound'
                    THEN t.quantity
                    ELSE 0
                END
            ), 0
        ) AS total_inbound,

        COALESCE(
            SUM(
                CASE
                    WHEN t.transaction_type = 'Outbound'
                    THEN t.quantity
                    ELSE 0
                END
            ), 0
        ) AS total_outbound

     FROM transactions t
     INNER JOIN products p
        ON t.product_id = p.product_id
     ${whereClause}`,
    params
  );

  return {
    total_transactions: Number(rows[0].total_transactions),
    total_inbound: Number(rows[0].total_inbound),
    total_outbound: Number(rows[0].total_outbound)
  };
};

module.exports = {
  getTransactionReport,
  getTransactionSummary
};