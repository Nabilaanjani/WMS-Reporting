
const db = require("../config/db");

const getUserRole = async (userId) => {
  const [rows] = await db.query(
    `SELECT user_id, username, role
     FROM users
     WHERE user_id = ?`,
    [userId]
  );

  if (rows.length === 0) {
    return null;
  }

  return rows[0];
};

module.exports = {
  getUserRole
};