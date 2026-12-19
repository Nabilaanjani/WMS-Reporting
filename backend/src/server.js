const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db");

// Import Routes
const userAccountRoutes = require("./routes/userAccount.routes");
const authorizationRoutes = require("./routes/authorization.routes");
const productCatalogRoutes = require("./routes/productCatalog.routes");
const savedReportFilterRoutes = require("./routes/savedReportFilter.routes");
const filterValidationRoutes = require("./routes/filterValidation.routes");
const activityLogRoutes = require("./routes/activityLog.routes");
const updateSavedFilterProcessRoutes = require("./routes/updateSavedFilterProcess.routes");
const inventoryReportRoutes = require("./routes/inventoryReport.routes");
const transactionReportRoutes = require("./routes/transactionReport.routes");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes

// User Account Routes
app.use("/api/v1/users", userAccountRoutes);

// Authorization Routes
app.use("/api/v1/authorization", authorizationRoutes);

// Product Catalog Routes
app.use("/api/v1/products", productCatalogRoutes);

// Saved Report Filter Routes
app.use("/api/v1/saved-filters", savedReportFilterRoutes);

// Filter Validation Routes
app.use("/api/v1/filter-validation", filterValidationRoutes);

// Activity Log Routes
app.use("/api/v1/activity-logs", activityLogRoutes);

// Inventory Report Routes
app.use("/api/v1/inventory-report", inventoryReportRoutes);

app.use("/api/v1/processes/update-saved-filter", updateSavedFilterProcessRoutes);

app.use( "/api/v1/transaction-report", transactionReportRoutes);

// Test endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "WMS Reporting Backend is running!"
  });
});

// Test database connection
app.get("/api/db-health", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT 1 AS result");

    res.status(200).json({
      success: true,
      message: "MySQL database connected successfully!",
      data: rows
    });
  } catch (error) {
    console.error("Database connection error:", error.message);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
      error: error.message
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});