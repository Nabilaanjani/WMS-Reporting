const db = require("../config/db");

// Validate saved report filter data
const validateSavedFilter = async (filterData) => {
  const {
    filter_name,
    date_from,
    date_to,
    item_name,
    transaction_type
  } = filterData;

  const errors = [];

  // Validate filter name
  if (!filter_name || !filter_name.trim()) {
    errors.push("Filter name is required");
  }

  // Validate date format (YYYY-MM-DD)
  const isValidDate = (date) => {
    if (typeof date !== "string") return false;

    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);

    if (!match) return false;

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);

    const parsedDate = new Date(Date.UTC(year, month - 1, day));

    return (
      parsedDate.getUTCFullYear() === year &&
      parsedDate.getUTCMonth() === month - 1 &&
      parsedDate.getUTCDate() === day
    );
  };

  if (!isValidDate(date_from)) {
    errors.push("Date from must be a valid date in YYYY-MM-DD format");
  }

  if (!isValidDate(date_to)) {
    errors.push("Date to must be a valid date in YYYY-MM-DD format");
  }

  // Validate date range
  if (
    isValidDate(date_from) &&
    isValidDate(date_to) &&
    date_from > date_to
  ) {
    errors.push("Date from cannot be later than date to");
  }

  // Validate product
  if (item_name && item_name.trim()) {
    const [products] = await db.query(
      `SELECT product_id
       FROM products
       WHERE product_name = ?`,
      [item_name.trim()]
    );

    if (products.length === 0) {
      errors.push("Selected product does not exist");
    }
  }

  // Validate transaction type
  const validTransactionTypes = ["Inbound", "Outbound", "All"];

  if (!validTransactionTypes.includes(transaction_type)) {
    errors.push("Invalid transaction type");
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

module.exports = {
  validateSavedFilter
};