const db = require("../config/db");

// Get all saved report filters
const getAllSavedFilters = async () => {
  const [rows] = await db.query(
    `SELECT
        filter_id,
        filter_name,
        date_from,
        date_to,
        item_name,
        transaction_type,
        user_id,
        created_at,
        updated_at
     FROM saved_report_filters
     ORDER BY updated_at DESC`
  );

  return rows;
};

// Get saved report filter by ID
const getSavedFilterById = async (filterId) => {
  const [rows] = await db.query(
    `SELECT
        filter_id,
        filter_name,
        date_from,
        date_to,
        item_name,
        transaction_type,
        user_id,
        created_at,
        updated_at
     FROM saved_report_filters
     WHERE filter_id = ?`,
    [filterId]
  );

  return rows[0] || null;
};

// Create new saved report filter
const createSavedFilter = async (filterData, userId) => {
  const {
    filter_name,
    date_from,
    date_to,
    item_name,
    transaction_type
  } = filterData;

  const [result] = await db.query(
    `INSERT INTO saved_report_filters
      (
        filter_name,
        date_from,
        date_to,
        item_name,
        transaction_type,
        user_id
      )
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      filter_name.trim(),
      date_from,
      date_to,
      item_name ? item_name.trim() : null,
      transaction_type,
      userId
    ]
  );

  return await getSavedFilterById(result.insertId);
};

// Update saved report filter
const updateSavedFilter = async (filterId, filterData) => {
  const {
    filter_name,
    date_from,
    date_to,
    item_name,
    transaction_type
  } = filterData;

  const [result] = await db.query(
    `UPDATE saved_report_filters
     SET
        filter_name = ?,
        date_from = ?,
        date_to = ?,
        item_name = ?,
        transaction_type = ?,
        updated_at = CURRENT_TIMESTAMP
     WHERE filter_id = ?`,
    [
      filter_name.trim(),
      date_from,
      date_to,
      item_name || null,
      transaction_type,
      filterId
    ]
  );

  if (result.affectedRows === 0) {
    return null;
  }

  return await getSavedFilterById(filterId);
};

// Delete saved report filter
const deleteSavedFilter = async (filterId) => {
  // Check whether the filter exists
  const existingFilter = await getSavedFilterById(filterId);

  if (!existingFilter) {
    return null;
  }

  // Delete the filter from database
  await db.query(
    `DELETE FROM saved_report_filters
     WHERE filter_id = ?`,
    [filterId]
  );

  // Return deleted filter information
  return existingFilter;
};

// Export functions
module.exports = {
  getAllSavedFilters,
  getSavedFilterById,
  createSavedFilter,
  updateSavedFilter,
  deleteSavedFilter
};