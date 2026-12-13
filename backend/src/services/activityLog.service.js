const db = require("../config/db");

// Create activity log
const createActivityLog = async (logData) => {
  const {
    user_id,
    entity_type,
    entity_id,
    action,
    description
  } = logData;

  const [result] = await db.query(
    `INSERT INTO activity_logs
      (user_id, entity_type, entity_id, action, description)
     VALUES (?, ?, ?, ?, ?)`,
    [
      user_id,
      entity_type,
      entity_id,
      action,
      description
    ]
  );

  return {
    log_id: result.insertId,
    user_id,
    entity_type,
    entity_id,
    action,
    description
  };
};

// Get activity logs
const getAllActivityLogs = async () => {
  const [rows] = await db.query(
    `SELECT
        log_id,
        user_id,
        entity_type,
        entity_id,
        action,
        description,
        created_at
     FROM activity_logs
     ORDER BY created_at DESC`
  );

  return rows;
};

module.exports = {
  createActivityLog,
  getAllActivityLogs
};