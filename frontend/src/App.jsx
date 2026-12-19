
import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api/v1/saved-filters";
const UPDATE_URL = "http://localhost:5000/api/v1/processes/update-saved-filter";
const INVENTORY_API_URL = "http://localhost:5000/api/v1/inventory-report";
const TRANSACTION_API_URL = "http://localhost:5000/api/v1/transaction-report";

const USER_ID = 1;

const EMPTY_FILTER = {
  date_from: "",
  date_to: "",
  item_name: "",
  transaction_type: "All",
};

const EMPTY_INVENTORY_FILTER = {
  product_name: "",
  stock_status: "All",
  warehouse_location: "All",
};

const EXPORT_COLUMNS = [
  { key: "reference_number", label: "Reference Number" },
  { key: "product_name", label: "Product Name" },
  { key: "transaction_type", label: "Transaction Type" },
  { key: "quantity", label: "Quantity" },
  { key: "transaction_date", label: "Transaction Date" },
  { key: "notes", label: "Notes" },
];

function App() {
  // ==========================================
  // PAGE NAVIGATION
  // ==========================================

  const [currentPage, setCurrentPage] = useState("transaction-report");

  // ==========================================
  // GENERAL NOTIFICATION
  // ==========================================

  const [notice, setNotice] = useState(null);

  // ==========================================
  // INVENTORY REPORT
  // ==========================================

  const [inventory, setInventory] = useState([]);

  const [inventorySummary, setInventorySummary] = useState({
    total_products: 0,
    total_stock: 0,
    low_stock_items: 0,
    normal_stock_items: 0,
  });

  const [inventoryLoading, setInventoryLoading] = useState(false);
  const [inventoryError, setInventoryError] = useState("");

  // Inventory Filter
  const [inventoryFilterForm, setInventoryFilterForm] = useState({
    ...EMPTY_INVENTORY_FILTER,
  });

  const [appliedInventoryFilters, setAppliedInventoryFilters] = useState({
    ...EMPTY_INVENTORY_FILTER,
  });

  // ==========================================
  // TRANSACTION REPORT
  // ==========================================

  const [transactions, setTransactions] = useState([]);

  const [transactionSummary, setTransactionSummary] = useState({
    total_transactions: 0,
    total_inbound: 0,
    total_outbound: 0,
  });

  const [transactionLoading, setTransactionLoading] = useState(false);
  const [transactionError, setTransactionError] = useState("");

  // ==========================================
  // TRANSACTION FILTER
  // ==========================================

  const [filterMode, setFilterMode] = useState("custom");

  const [transactionFilterForm, setTransactionFilterForm] =
    useState({ ...EMPTY_FILTER });

  const [appliedTransactionFilters, setAppliedTransactionFilters] =
    useState({ ...EMPTY_FILTER });

  // ==========================================
  // SAVED REPORT FILTERS
  // ==========================================

  const [filters, setFilters] = useState([]);
  const [filtersLoading, setFiltersLoading] = useState(false);
  const [filtersError, setFiltersError] = useState("");

  const [selectedSavedFilterId, setSelectedSavedFilterId] = useState("");
  const [editingFilter, setEditingFilter] = useState(null);

  const [isManageFiltersOpen, setIsManageFiltersOpen] = useState(false);
  const [isSaveFilterModalOpen, setIsSaveFilterModalOpen] = useState(false);

  const [saveFilterName, setSaveFilterName] = useState("");
  const [savingFilter, setSavingFilter] = useState(false);
  const [deletingFilterId, setDeletingFilterId] = useState(null);

  // ==========================================
  // DOWNLOAD TRANSACTION REPORT
  // ==========================================

  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportScope, setExportScope] = useState("filtered");
  const [isExporting, setIsExporting] = useState(false);

  const [selectedExportColumns, setSelectedExportColumns] =
    useState(EXPORT_COLUMNS.map((column) => column.key));

  // ==========================================
  // DATE FORMATTING
  // ==========================================

  const toInputDate = (date) => {
    if (!date) return "";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "";

    const year = parsed.getFullYear();
    const month = String(parsed.getMonth() + 1).padStart(2, "0");
    const day = String(parsed.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-GB");
  };

  const formatDateTime = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ==========================================
  // FETCH INVENTORY REPORT
  // ==========================================

  const fetchInventory = async () => {
    try {
      setInventoryLoading(true);
      setInventoryError("");

      const response = await fetch(INVENTORY_API_URL);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to retrieve inventory report"
        );
      }

      setInventory(result.data || []);

      setInventorySummary({
        total_products: Number(result.summary?.total_products || 0),
        total_stock: Number(result.summary?.total_stock || 0),
        low_stock_items: Number(result.summary?.low_stock_items || 0),
        normal_stock_items: Number(result.summary?.normal_stock_items || 0),
      });
    } catch (err) {
      setInventoryError(err.message);
    } finally {
      setInventoryLoading(false);
    }
  };

  // ==========================================
  // INVENTORY FILTER LOGIC
  // ==========================================

  const filteredInventory = inventory.filter((item) => {
    const productMatch = (item.product_name || "")
      .toLowerCase()
      .includes(appliedInventoryFilters.product_name.toLowerCase().trim());

    const statusMatch =
      appliedInventoryFilters.stock_status === "All" ||
      item.stock_status === appliedInventoryFilters.stock_status;

    const locationMatch =
      appliedInventoryFilters.warehouse_location === "All" ||
      item.warehouse_location === appliedInventoryFilters.warehouse_location;

    return productMatch && statusMatch && locationMatch;
  });

  const filteredInventorySummary = {
    total_products: filteredInventory.length,

    total_stock: filteredInventory.reduce(
      (total, item) => total + Number(item.stock_quantity || 0),
      0
    ),

    low_stock_items: filteredInventory.filter(
      (item) => item.stock_status === "Low Stock"
    ).length,

    normal_stock_items: filteredInventory.filter(
      (item) => item.stock_status === "Normal"
    ).length,
  };

  const inventoryLocations = [
    ...new Set(
      inventory
        .map((item) => item.warehouse_location)
        .filter(Boolean)
    ),
  ];

  const handleInventoryFilterChange = (event) => {
    const { name, value } = event.target;

    setInventoryFilterForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleApplyInventoryFilter = () => {
    setAppliedInventoryFilters({ ...inventoryFilterForm });
  };

  const handleResetInventoryFilter = () => {
    setInventoryFilterForm({ ...EMPTY_INVENTORY_FILTER });
    setAppliedInventoryFilters({ ...EMPTY_INVENTORY_FILTER });
  };

  // ==========================================
  // DOWNLOAD INVENTORY REPORT
  // ==========================================

  const handleDownloadInventoryReport = () => {
    if (filteredInventory.length === 0) {
      alert("No inventory data available to download.");
      return;
    }

    const columns = [
      { key: "product_name", label: "Product Name" },
      { key: "stock_quantity", label: "Stock Quantity" },
      { key: "minimum_stock", label: "Minimum Stock" },
      { key: "warehouse_location", label: "Warehouse Location" },
      { key: "stock_status", label: "Stock Status" },
      { key: "last_updated", label: "Last Updated" },
    ];

    const csvRows = [
      columns.map((column) => `"${column.label}"`).join(","),

      ...filteredInventory.map((item) =>
        columns
          .map((column) => {
            let value = item[column.key] ?? "-";

            if (column.key === "last_updated" && item.last_updated) {
              value = formatDateTime(item.last_updated);
            }

            const escapedValue = String(value).replace(/"/g, '""');

            return `"${escapedValue}"`;
          })
          .join(",")
      ),
    ];

    const csvContent = "\uFEFF" + csvRows.join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    link.href = url;
    link.download = `inventory-report-${year}-${month}-${day}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // ==========================================
  // FETCH TRANSACTION REPORT
  // ==========================================

  const fetchTransactions = async (
    filterValues = appliedTransactionFilters
  ) => {
    try {
      setTransactionLoading(true);
      setTransactionError("");

      const queryParams = new URLSearchParams();

      if (filterValues.date_from) {
        queryParams.append("date_from", filterValues.date_from);
      }

      if (filterValues.date_to) {
        queryParams.append("date_to", filterValues.date_to);
      }

      if (filterValues.item_name?.trim()) {
        queryParams.append("item_name", filterValues.item_name.trim());
      }

      if (filterValues.transaction_type !== "All") {
        queryParams.append(
          "transaction_type",
          filterValues.transaction_type
        );
      }

      const queryString = queryParams.toString();

      const url = queryString
        ? `${TRANSACTION_API_URL}?${queryString}`
        : TRANSACTION_API_URL;

      const response = await fetch(url);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to retrieve transaction report"
        );
      }

      setTransactions(result.data || []);

      setTransactionSummary({
        total_transactions: Number(
          result.summary?.total_transactions || 0
        ),
        total_inbound: Number(result.summary?.total_inbound || 0),
        total_outbound: Number(result.summary?.total_outbound || 0),
      });
    } catch (err) {
      setTransactionError(err.message);
    } finally {
      setTransactionLoading(false);
    }
  };

  // ==========================================
  // FETCH SAVED REPORT FILTERS
  // ==========================================

  const fetchFilters = async () => {
    try {
      setFiltersLoading(true);
      setFiltersError("");

      const response = await fetch(API_URL);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to retrieve saved filters"
        );
      }

      setFilters(result.data || []);
    } catch (err) {
      setFiltersError(err.message);
    } finally {
      setFiltersLoading(false);
    }
  };

  // ==========================================
  // INITIAL DATA
  // ==========================================

  useEffect(() => {
    fetchTransactions(EMPTY_FILTER);
    fetchFilters();
  }, []);

  // ==========================================
  // HANDLE TRANSACTION FILTER INPUT
  // ==========================================

  const handleTransactionFilterChange = (event) => {
    const { name, value } = event.target;

    setTransactionFilterForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==========================================
  // APPLY TRANSACTION FILTER
  // ==========================================

  const handleApplyTransactionFilter = async () => {
    const { date_from, date_to } = transactionFilterForm;

    if (date_from && date_to && date_from > date_to) {
      setTransactionError("Date From cannot be later than Date To.");
      return;
    }

    const appliedFilters = { ...transactionFilterForm };

    setAppliedTransactionFilters(appliedFilters);
    setEditingFilter(null);
    setNotice(null);

    await fetchTransactions(appliedFilters);
  };

  // ==========================================
  // RESET TRANSACTION FILTER
  // ==========================================

  const handleResetTransactionFilter = () => {
    setTransactionFilterForm({ ...EMPTY_FILTER });
    setAppliedTransactionFilters({ ...EMPTY_FILTER });
    setSelectedSavedFilterId("");
    setEditingFilter(null);
    setTransactionError("");
    setNotice(null);

    fetchTransactions(EMPTY_FILTER);
  };

  // ==========================================
  // LOAD SELECTED SAVED FILTER
  // ==========================================

  const handleLoadSavedFilter = () => {
    if (!selectedSavedFilterId) {
      setNotice({
        type: "error",
        message: "Please select a saved filter first.",
      });
      return;
    }

    const selectedFilter = filters.find(
      (filter) =>
        String(filter.filter_id) === String(selectedSavedFilterId)
    );

    if (!selectedFilter) {
      setNotice({
        type: "error",
        message: "Selected saved filter could not be found.",
      });
      return;
    }

    const loadedFilter = {
      date_from: toInputDate(selectedFilter.date_from),
      date_to: toInputDate(selectedFilter.date_to),
      item_name: selectedFilter.item_name || "",
      transaction_type: selectedFilter.transaction_type || "All",
    };

    setTransactionFilterForm(loadedFilter);
    setEditingFilter(null);
    setFilterMode("custom");

    setNotice({
      type: "success",
      message: `"${selectedFilter.filter_name}" loaded. Click Apply Filter to view the report.`,
    });
  };

  // ==========================================
  // OPEN SAVE FILTER MODAL
  // ==========================================

  const handleOpenSaveFilterModal = () => {
    if (
      !appliedTransactionFilters.date_from ||
      !appliedTransactionFilters.date_to
    ) {
      setNotice({
        type: "error",
        message:
          "Please apply a filter with Date From and Date To before saving.",
      });
      return;
    }

    setSaveFilterName("");
    setIsSaveFilterModalOpen(true);
  };

  // ==========================================
  // CREATE SAVED REPORT FILTER
  // ==========================================

  const handleSaveCurrentFilter = async (event) => {
    event.preventDefault();

    if (!saveFilterName.trim()) {
      setNotice({
        type: "error",
        message: "Please enter a filter name.",
      });
      return;
    }

    try {
      setSavingFilter(true);
      setNotice(null);

      const payload = {
        filter_name: saveFilterName.trim(),
        ...appliedTransactionFilters,
      };

      const response = await fetch(`${API_URL}/${USER_ID}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.errors?.join(", ") ||
            result.message ||
            "Failed to save report filter"
        );
      }

      setIsSaveFilterModalOpen(false);
      setSaveFilterName("");

      setNotice({
        type: "success",
        message: "Saved report filter created successfully!",
      });

      await fetchFilters();
    } catch (err) {
      setNotice({
        type: "error",
        message: `FAILED: ${err.message}`,
      });
    } finally {
      setSavingFilter(false);
    }
  };

  // ==========================================
  // LOAD FILTER FOR EDITING
  // ==========================================

  const handleEditSavedFilter = (filter) => {
    setTransactionFilterForm({
      date_from: toInputDate(filter.date_from),
      date_to: toInputDate(filter.date_to),
      item_name: filter.item_name || "",
      transaction_type: filter.transaction_type || "All",
    });

    setSaveFilterName(filter.filter_name || "");
    setEditingFilter(filter);
    setSelectedSavedFilterId(String(filter.filter_id));
    setFilterMode("custom");
    setIsManageFiltersOpen(false);

    setNotice({
      type: "success",
      message: `Editing "${filter.filter_name}". Update the criteria and save your changes.`,
    });
  };

  // ==========================================
  // UPDATE SAVED REPORT FILTER
  // ==========================================

  const handleUpdateSavedFilter = async () => {
    if (!editingFilter) return;

    const { date_from, date_to } = transactionFilterForm;

    if (!saveFilterName.trim()) {
      setNotice({
        type: "error",
        message: "Please enter a filter name.",
      });
      return;
    }

    if (!date_from || !date_to) {
      setNotice({
        type: "error",
        message: "Date From and Date To are required.",
      });
      return;
    }

    if (date_from > date_to) {
      setNotice({
        type: "error",
        message: "Date From cannot be later than Date To.",
      });
      return;
    }

    try {
      setSavingFilter(true);
      setNotice(null);

      const payload = {
        filter_name: saveFilterName.trim(),
        ...transactionFilterForm,
      };

      const response = await fetch(
        `${UPDATE_URL}/${USER_ID}/${editingFilter.filter_id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.errors?.join(", ") ||
            result.message ||
            "Failed to update saved report filter"
        );
      }

      setEditingFilter(null);
      setSaveFilterName("");

      setNotice({
        type: "success",
        message: "Saved report filter updated successfully!",
      });

      await fetchFilters();
    } catch (err) {
      setNotice({
        type: "error",
        message: `FAILED: ${err.message}`,
      });
    } finally {
      setSavingFilter(false);
    }
  };

  // ==========================================
  // DELETE SAVED REPORT FILTER
  // ==========================================

  const handleDeleteSavedFilter = async (filter) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${filter.filter_name}"?`
    );

    if (!confirmDelete) return;

    try {
      setDeletingFilterId(filter.filter_id);
      setNotice(null);

      const response = await fetch(
        `${API_URL}/${filter.filter_id}/${USER_ID}`,
        { method: "DELETE" }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to delete saved report filter"
        );
      }

      if (editingFilter?.filter_id === filter.filter_id) {
        setEditingFilter(null);
        setSaveFilterName("");
      }

      if (String(selectedSavedFilterId) === String(filter.filter_id)) {
        setSelectedSavedFilterId("");
      }

      setNotice({
        type: "success",
        message: "Saved report filter deleted successfully!",
      });

      await fetchFilters();
    } catch (err) {
      setNotice({
        type: "error",
        message: `FAILED: ${err.message}`,
      });
    } finally {
      setDeletingFilterId(null);
    }
  };

  // ==========================================
  // CANCEL FILTER EDITING
  // ==========================================

  const handleCancelEditing = () => {
    setEditingFilter(null);
    setSaveFilterName("");
    setTransactionFilterForm({ ...appliedTransactionFilters });
    setNotice(null);
  };

  // ==========================================
  // DOWNLOAD TRANSACTION REPORT
  // ==========================================

  const handleDownloadReport = async () => {
    if (selectedExportColumns.length === 0) {
      alert("Please select at least one column.");
      return;
    }

    try {
      setIsExporting(true);

      let exportData = transactions;

      if (exportScope === "all") {
        const response = await fetch(TRANSACTION_API_URL);
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to retrieve all transactions."
          );
        }

        exportData = result.data || [];
      }

      if (!exportData || exportData.length === 0) {
        alert("No transaction data available to download.");
        return;
      }

      const selectedColumns = EXPORT_COLUMNS.filter((column) =>
        selectedExportColumns.includes(column.key)
      );

      const csvRows = [
        selectedColumns.map((column) => `"${column.label}"`).join(","),

        ...exportData.map((item) =>
          selectedColumns
            .map((column) => {
              let value = item[column.key] ?? "-";

              if (
                column.key === "transaction_date" &&
                item[column.key]
              ) {
                value = formatDateTime(item[column.key]);
              }

              const escapedValue = String(value).replace(/"/g, '""');

              return `"${escapedValue}"`;
            })
            .join(",")
        ),
      ];

      const csvContent = "\uFEFF" + csvRows.join("\n");

      const blob = new Blob([csvContent], {
        type: "text/csv;charset=utf-8;",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, "0");
      const day = String(now.getDate()).padStart(2, "0");

      const scopeName =
        exportScope === "all"
          ? "all-transactions"
          : "filtered-transactions";

      link.href = url;
      link.download =
        `transaction-report-${scopeName}-${year}-${month}-${day}.csv`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.setTimeout(() => URL.revokeObjectURL(url), 1000);

      setIsExportModalOpen(false);
    } catch (err) {
      alert(`Failed to download report: ${err.message}`);
    } finally {
      setIsExporting(false);
    }
  };

  // ==========================================
  // EXPORT COLUMN SELECTION
  // ==========================================

  const handleExportColumnChange = (columnKey) => {
    setSelectedExportColumns((previous) =>
      previous.includes(columnKey)
        ? previous.filter((key) => key !== columnKey)
        : [...previous, columnKey]
    );
  };

  const handleSelectAllExportColumns = () => {
    setSelectedExportColumns(
      selectedExportColumns.length === EXPORT_COLUMNS.length
        ? []
        : EXPORT_COLUMNS.map((column) => column.key)
    );
  };

  // ==========================================
  // PAGE NAVIGATION
  // ==========================================

  const handleNavigate = (page) => {
    setCurrentPage(page);
    setNotice(null);
    setIsExportModalOpen(false);
    setIsSaveFilterModalOpen(false);
    setIsManageFiltersOpen(false);

    if (page === "inventory-report") {
      fetchInventory();
    }

    if (page === "transaction-report") {
      fetchTransactions(appliedTransactionFilters);
      fetchFilters();
    }
  };

  // ==========================================
  // MAIN RENDER
  // ==========================================

  return (
    <div className="app-container">
      {/* SIDEBAR */}

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">W</div>

          <div>
            <h2>WMS</h2>
            <span>Reporting System</span>
          </div>
        </div>

        <div className="sidebar-menu">
          <p className="menu-label">MAIN MENU</p>

          <div
            className={`menu-item ${
              currentPage === "inventory-report" ? "active" : ""
            }`}
            onClick={() => handleNavigate("inventory-report")}
          >
            <span>▤</span>
            Inventory Report
          </div>

          <div
            className={`menu-item ${
              currentPage === "transaction-report" ? "active" : ""
            }`}
            onClick={() => handleNavigate("transaction-report")}
          >
            <span>⇄</span>
            Transaction Report
          </div>

          <p className="menu-label">ACCOUNT</p>

          <div className="menu-item">
            <span>⚙</span>
            Settings
          </div>
        </div>

        <div className="sidebar-profile">
          <div className="avatar">S</div>

          <div>
            <strong>Supervisor</strong>
            <span>Warehouse Supervisor</span>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">
        {/* TOPBAR */}

        <header className="topbar">
          <div>
            <span className="breadcrumb">
              WMS / Reports /{" "}
              {currentPage === "inventory-report"
                ? "Inventory Report"
                : "Transaction Report"}
            </span>

            <h3>Reporting Management</h3>
          </div>

          <div className="topbar-user">
            <span className="notification">♧</span>
            <div className="avatar small">S</div>
          </div>
        </header>

        <section className="content">
          {/* ==================================
              INVENTORY REPORT PAGE
          ================================== */}

          {currentPage === "inventory-report" ? (
            <>
              <div className="page-heading">
                <div>
                  <h1>Inventory Report</h1>
                  <p>
                    Monitor product stock levels and warehouse inventory
                    status.
                  </p>
                </div>

                <div className="page-heading-actions">
                  <button
                    className="cancel-button"
                    onClick={handleDownloadInventoryReport}
                    disabled={inventoryLoading || filteredInventory.length === 0}
                  >
                    ↓ Download Report
                  </button>

                  <button
                    className="primary-button"
                    onClick={fetchInventory}
                    disabled={inventoryLoading}
                  >
                    {inventoryLoading ? "Refreshing..." : "↻ Refresh Report"}
                  </button>
                </div>
              </div>

              {inventoryError && (
                <div className="notification-message error-message">
                  FAILED: {inventoryError}
                </div>
              )}

              {/* INVENTORY SUMMARY */}

              <div className="summary-cards inventory-summary">
                <div className="summary-card">
                  <span>Total Products</span>
                  <h2>{filteredInventorySummary.total_products}</h2>
                  <p>Products matching current filters</p>
                </div>

                <div className="summary-card">
                  <span>Total Stock</span>
                  <h2>
                    {filteredInventorySummary.total_stock.toLocaleString(
                      "en-US"
                    )}
                  </h2>
                  <p>Total available units</p>
                </div>

                <div className="summary-card">
                  <span>Low Stock Items</span>
                  <h2 className="low-stock-number">
                    {filteredInventorySummary.low_stock_items}
                  </h2>
                  <p>Products requiring attention</p>
                </div>

                <div className="summary-card">
                  <span>Normal Stock Items</span>
                  <h2 className="normal-stock-number">
                    {filteredInventorySummary.normal_stock_items}
                  </h2>
                  <p>Products with sufficient stock</p>
                </div>
              </div>

              {/* INVENTORY FILTER */}

              <div className="filter-section">
                <div className="filter-heading">
                  <div>
                    <h2>Filter Inventory</h2>
                    <p>
                      Search and narrow down inventory data by product,
                      stock status, or warehouse location.
                    </p>
                  </div>
                </div>

                <div className="inventory-filter-grid">
                  <div className="form-group">
                    <label>Product Name</label>
                    <input
                      type="text"
                      name="product_name"
                      value={inventoryFilterForm.product_name}
                      onChange={handleInventoryFilterChange}
                      placeholder="Enter product name"
                    />
                  </div>

                  <div className="form-group">
                    <label>Stock Status</label>
                    <select
                      name="stock_status"
                      value={inventoryFilterForm.stock_status}
                      onChange={handleInventoryFilterChange}
                    >
                      <option value="All">All Status</option>
                      <option value="Normal">Normal</option>
                      <option value="Low Stock">Low Stock</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Warehouse Location</label>
                    <select
                      name="warehouse_location"
                      value={inventoryFilterForm.warehouse_location}
                      onChange={handleInventoryFilterChange}
                    >
                      <option value="All">All Locations</option>

                      {inventoryLocations.map((location) => (
                        <option key={location} value={location}>
                          {location}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="filter-actions">
                  <button
                    type="button"
                    className="cancel-button"
                    onClick={handleResetInventoryFilter}
                    disabled={inventoryLoading}
                  >
                    Reset Filter
                  </button>

                  <button
                    type="button"
                    className="primary-button"
                    onClick={handleApplyInventoryFilter}
                    disabled={inventoryLoading}
                  >
                    Apply Filter
                  </button>
                </div>
              </div>

              {/* INVENTORY TABLE */}

              <div className="table-section">
                <div className="section-heading">
                  <div>
                    <h2>Inventory List</h2>
                    <p>
                      Showing {filteredInventory.length} of {inventory.length}{" "}
                      products.
                    </p>
                  </div>
                </div>

                {inventoryLoading ? (
                  <div className="status-message">
                    Loading inventory report...
                  </div>
                ) : inventoryError ? (
                  <div className="status-message error-message">
                    <strong>FAILED</strong>
                    <p>{inventoryError}</p>
                  </div>
                ) : filteredInventory.length === 0 ? (
                  <div className="status-message">
                    No inventory data matches the selected filters.
                  </div>
                ) : (
                  <div className="table-wrapper">
                    <table className="filter-table inventory-table">
                      <thead>
                        <tr>
                          <th>No.</th>
                          <th>Product Name</th>
                          <th>Stock Quantity</th>
                          <th>Minimum Stock</th>
                          <th>Warehouse Location</th>
                          <th>Stock Status</th>
                          <th>Last Updated</th>
                        </tr>
                      </thead>

                      <tbody>
                        {filteredInventory.map((item, index) => (
                          <tr key={item.inventory_id}>
                            <td>{index + 1}</td>
                            <td>
                              <strong>{item.product_name}</strong>
                            </td>
                            <td>
                              {Number(item.stock_quantity).toLocaleString(
                                "en-US"
                              )}
                            </td>
                            <td>
                              {Number(item.minimum_stock).toLocaleString(
                                "en-US"
                              )}
                            </td>
                            <td>{item.warehouse_location}</td>
                            <td>
                              <span
                                className={`stock-badge ${
                                  item.stock_status === "Low Stock"
                                    ? "low-stock"
                                    : "normal-stock"
                                }`}
                              >
                                {item.stock_status}
                              </span>
                            </td>
                            <td>{formatDate(item.last_updated)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              {/* ==================================
                  TRANSACTION REPORT PAGE
              ================================== */}

              <div className="page-heading">
                <div>
                  <h1>Transaction Report</h1>
                  <p>
                    Monitor inbound and outbound warehouse transaction
                    activities.
                  </p>
                </div>

                <div className="page-heading-actions">
                  <button
                    className="cancel-button"
                    onClick={() => setIsExportModalOpen(true)}
                    disabled={transactionLoading}
                  >
                    ↓ Download Report
                  </button>

                  <button
                    className="primary-button"
                    onClick={() =>
                      fetchTransactions(appliedTransactionFilters)
                    }
                    disabled={transactionLoading}
                  >
                    {transactionLoading
                      ? "Refreshing..."
                      : "↻ Refresh Report"}
                  </button>
                </div>
              </div>

              {notice && (
                <div
                  className={`notification-message ${
                    notice.type === "success"
                      ? "success-message"
                      : "error-message"
                  }`}
                >
                  {notice.message}
                </div>
              )}

              {transactionError && (
                <div className="notification-message error-message">
                  FAILED: {transactionError}
                </div>
              )}

              {/* FILTER REPORT SECTION */}

              <div className="filter-section">
                <div className="filter-heading">
                  <div>
                    <h2>Filter Report</h2>
                    <p>
                      Choose a custom filter or use a previously saved
                      configuration.
                    </p>
                  </div>
                </div>

                {/* FILTER MODE */}

                <div className="filter-mode-control">
                  <button
                    type="button"
                    className={
                      filterMode === "custom"
                        ? "filter-mode-button active"
                        : "filter-mode-button"
                    }
                    onClick={() => {
                      setFilterMode("custom");
                      setNotice(null);
                    }}
                  >
                    Custom Filter
                  </button>

                  <button
                    type="button"
                    className={
                      filterMode === "saved"
                        ? "filter-mode-button active"
                        : "filter-mode-button"
                    }
                    onClick={() => {
                      setFilterMode("saved");
                      setNotice(null);
                      fetchFilters();
                    }}
                  >
                    Saved Filter
                  </button>
                </div>

                {/* SAVED FILTER SELECTION */}

                {filterMode === "saved" && (
                  <div className="saved-filter-selection">
                    <div className="form-group">
                      <label>Select Saved Filter</label>

                      <select
                        value={selectedSavedFilterId}
                        onChange={(event) =>
                          setSelectedSavedFilterId(event.target.value)
                        }
                      >
                        <option value="">Choose a saved filter</option>

                        {filters.map((filter) => (
                          <option
                            key={filter.filter_id}
                            value={filter.filter_id}
                          >
                            {filter.filter_name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="saved-filter-actions">
                      <button
                        type="button"
                        className="primary-button"
                        onClick={handleLoadSavedFilter}
                        disabled={!selectedSavedFilterId}
                      >
                        Load Selected Filter
                      </button>

                      <button
                        type="button"
                        className="cancel-button"
                        onClick={() => setIsManageFiltersOpen(true)}
                      >
                        Manage Saved Filters
                      </button>
                    </div>

                    {filtersLoading && (
                      <p className="helper-text">
                        Loading saved filters...
                      </p>
                    )}

                    {!filtersLoading && filters.length === 0 && (
                      <p className="helper-text">
                        You have no saved filters yet. Apply a custom
                        filter and save it for future use.
                      </p>
                    )}

                    {filtersError && (
                      <p className="error-text">{filtersError}</p>
                    )}
                  </div>
                )}

                {/* CUSTOM FILTER FORM */}

                {filterMode === "custom" && (
                  <>
                    {editingFilter && (
                      <div className="editing-filter-banner">
                        <div>
                          <strong>
                            Editing: {editingFilter.filter_name}
                          </strong>
                          <p>
                            Modify the filter criteria and save your
                            changes.
                          </p>
                        </div>

                        <button
                          type="button"
                          className="text-button"
                          onClick={handleCancelEditing}
                        >
                          Cancel Editing
                        </button>
                      </div>
                    )}

                    <div className="transaction-filter-grid">
                      <div className="form-group">
                        <label>Date From</label>
                        <input
                          type="date"
                          name="date_from"
                          value={transactionFilterForm.date_from}
                          onChange={handleTransactionFilterChange}
                          max={transactionFilterForm.date_to || undefined}
                        />
                      </div>

                      <div className="form-group">
                        <label>Date To</label>
                        <input
                          type="date"
                          name="date_to"
                          value={transactionFilterForm.date_to}
                          onChange={handleTransactionFilterChange}
                          min={transactionFilterForm.date_from || undefined}
                        />
                      </div>

                      <div className="form-group">
                        <label>Item Name</label>
                        <input
                          type="text"
                          name="item_name"
                          value={transactionFilterForm.item_name}
                          onChange={handleTransactionFilterChange}
                          placeholder="Enter product name"
                        />
                      </div>

                      <div className="form-group">
                        <label>Transaction Type</label>
                        <select
                          name="transaction_type"
                          value={transactionFilterForm.transaction_type}
                          onChange={handleTransactionFilterChange}
                        >
                          <option value="All">All Transactions</option>
                          <option value="Inbound">Inbound</option>
                          <option value="Outbound">Outbound</option>
                        </select>
                      </div>
                    </div>

                    <div className="filter-actions">
                      <button
                        type="button"
                        className="cancel-button"
                        onClick={handleResetTransactionFilter}
                        disabled={transactionLoading}
                      >
                        Reset Filter
                      </button>

                      <div className="filter-primary-actions">
                        {editingFilter ? (
                          <button
                            type="button"
                            className="primary-button"
                            onClick={handleUpdateSavedFilter}
                            disabled={savingFilter}
                          >
                            {savingFilter
                              ? "Updating..."
                              : "Update Saved Filter"}
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="cancel-button"
                            onClick={handleOpenSaveFilterModal}
                            disabled={transactionLoading}
                          >
                            + Save Current Filter
                          </button>
                        )}

                        <button
                          type="button"
                          className="primary-button"
                          onClick={handleApplyTransactionFilter}
                          disabled={transactionLoading}
                        >
                          {transactionLoading
                            ? "Applying..."
                            : "Apply Filter"}
                        </button>
                      </div>
                    </div>

                    {editingFilter && (
                      <div className="form-group saved-filter-name-field">
                        <label>Saved Filter Name</label>
                        <input
                          type="text"
                          value={saveFilterName}
                          onChange={(event) =>
                            setSaveFilterName(event.target.value)
                          }
                          maxLength="100"
                          placeholder="Enter saved filter name"
                        />
                      </div>
                    )}
                  </>
                )}

                {/* MANAGE SAVED FILTERS */}

                {isManageFiltersOpen && (
                  <div className="manage-filters-panel">
                    <div className="section-heading">
                      <div>
                        <h2>Manage Saved Filters</h2>
                        <p>
                          View, update, or delete your saved filter
                          configurations.
                        </p>
                      </div>

                      <button
                        type="button"
                        className="modal-close-button"
                        onClick={() => setIsManageFiltersOpen(false)}
                      >
                        ×
                      </button>
                    </div>

                    {filtersLoading ? (
                      <div className="status-message">
                        Loading saved filters...
                      </div>
                    ) : filtersError ? (
                      <div className="status-message error-message">
                        {filtersError}
                      </div>
                    ) : filters.length === 0 ? (
                      <div className="status-message">
                        No saved report filters found.
                      </div>
                    ) : (
                      <div className="table-wrapper">
                        <table className="filter-table">
                          <thead>
                            <tr>
                              <th>Filter Name</th>
                              <th>Date From</th>
                              <th>Date To</th>
                              <th>Item</th>
                              <th>Transaction Type</th>
                              <th>Last Updated</th>
                              <th>Action</th>
                            </tr>
                          </thead>

                          <tbody>
                            {filters.map((filter) => (
                              <tr key={filter.filter_id}>
                                <td>
                                  <strong>{filter.filter_name}</strong>
                                </td>
                                <td>{formatDate(filter.date_from)}</td>
                                <td>{formatDate(filter.date_to)}</td>
                                <td>{filter.item_name || "All Items"}</td>
                                <td>
                                  <span className="transaction-badge">
                                    {filter.transaction_type}
                                  </span>
                                </td>
                                <td>{formatDate(filter.updated_at)}</td>
                                <td>
                                  <div className="action-buttons">
                                    <button
                                      type="button"
                                      className="edit-button"
                                      onClick={() =>
                                        handleEditSavedFilter(filter)
                                      }
                                      disabled={deletingFilterId !== null}
                                    >
                                      Edit
                                    </button>

                                    <button
                                      type="button"
                                      className="delete-button"
                                      onClick={() =>
                                        handleDeleteSavedFilter(filter)
                                      }
                                      disabled={
                                        deletingFilterId !== null ||
                                        savingFilter
                                      }
                                    >
                                      {deletingFilterId === filter.filter_id
                                        ? "Deleting..."
                                        : "Delete"}
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* TRANSACTION SUMMARY */}

              <div className="summary-cards transaction-summary">
                <div className="summary-card">
                  <span>Total Transactions</span>
                  <h2>{transactionSummary.total_transactions}</h2>
                  <p>Recorded warehouse transactions</p>
                </div>

                <div className="summary-card">
                  <span>Total Inbound</span>
                  <h2 className="normal-stock-number">
                    {transactionSummary.total_inbound.toLocaleString(
                      "en-US"
                    )}
                  </h2>
                  <p>Total incoming product units</p>
                </div>

                <div className="summary-card">
                  <span>Total Outbound</span>
                  <h2 className="low-stock-number">
                    {transactionSummary.total_outbound.toLocaleString(
                      "en-US"
                    )}
                  </h2>
                  <p>Total outgoing product units</p>
                </div>
              </div>

              {/* TRANSACTION TABLE */}

              <div className="table-section">
                <div className="section-heading">
                  <div>
                    <h2>Transaction List</h2>
                    <p>
                      Overview of inbound and outbound warehouse
                      transactions.
                    </p>
                  </div>
                </div>

                {transactionLoading ? (
                  <div className="status-message">
                    Loading transaction report...
                  </div>
                ) : transactionError ? (
                  <div className="status-message error-message">
                    <strong>FAILED</strong>
                    <p>{transactionError}</p>
                  </div>
                ) : transactions.length === 0 ? (
                  <div className="status-message">
                    No transaction data found.
                  </div>
                ) : (
                  <div className="table-wrapper">
                    <table className="filter-table transaction-table">
                      <thead>
                        <tr>
                          <th>No.</th>
                          <th>Reference Number</th>
                          <th>Product Name</th>
                          <th>Transaction Type</th>
                          <th>Quantity</th>
                          <th>Transaction Date</th>
                          <th>Notes</th>
                        </tr>
                      </thead>

                      <tbody>
                        {transactions.map((item, index) => (
                          <tr key={item.transaction_id}>
                            <td>{index + 1}</td>
                            <td>
                              <strong>
                                {item.reference_number || "-"}
                              </strong>
                            </td>
                            <td>{item.product_name}</td>
                            <td>
                              <span
                                className={`transaction-type-badge ${
                                  item.transaction_type === "Inbound"
                                    ? "inbound"
                                    : "outbound"
                                }`}
                              >
                                {item.transaction_type}
                              </span>
                            </td>
                            <td>
                              {Number(item.quantity).toLocaleString(
                                "en-US"
                              )}
                            </td>
                            <td>
                              {formatDateTime(item.transaction_date)}
                            </td>
                            <td>{item.notes || "-"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </section>
      </main>

      {/* ==================================
          SAVE CURRENT FILTER MODAL
      ================================== */}

      {isSaveFilterModalOpen && (
        <div className="export-modal-overlay">
          <div
            className="export-modal save-filter-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="save-filter-title"
          >
            <div className="export-modal-header">
              <div>
                <h2 id="save-filter-title">Save Current Filter</h2>
                <p>
                  Give this filter configuration a name so you can reuse
                  it later.
                </p>
              </div>

              <button
                type="button"
                className="modal-close-button"
                onClick={() => setIsSaveFilterModalOpen(false)}
                disabled={savingFilter}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveCurrentFilter}>
              <div className="form-group">
                <label>Filter Name</label>
                <input
                  type="text"
                  value={saveFilterName}
                  onChange={(event) =>
                    setSaveFilterName(event.target.value)
                  }
                  placeholder="Example: December Inbound Report"
                  maxLength="100"
                  required
                />
              </div>

              <div className="saved-filter-preview">
                <h3>Filter Configuration</h3>
                <p>
                  <strong>Date From:</strong>{" "}
                  {appliedTransactionFilters.date_from}
                </p>
                <p>
                  <strong>Date To:</strong>{" "}
                  {appliedTransactionFilters.date_to}
                </p>
                <p>
                  <strong>Item Name:</strong>{" "}
                  {appliedTransactionFilters.item_name || "All Items"}
                </p>
                <p>
                  <strong>Transaction Type:</strong>{" "}
                  {appliedTransactionFilters.transaction_type}
                </p>
              </div>

              <div className="export-modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setIsSaveFilterModalOpen(false)}
                  disabled={savingFilter}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={savingFilter}
                >
                  {savingFilter ? "Saving..." : "Save Filter"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================
          DOWNLOAD TRANSACTION REPORT MODAL
      ================================== */}

      {isExportModalOpen && (
        <div className="export-modal-overlay">
          <div
            className="export-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="export-modal-title"
          >
            <div className="export-modal-header">
              <div>
                <h2 id="export-modal-title">
                  Download Transaction Report
                </h2>
                <p>
                  Choose the data and columns you want to include.
                </p>
              </div>

              <button
                type="button"
                className="modal-close-button"
                onClick={() => setIsExportModalOpen(false)}
                disabled={isExporting}
                aria-label="Close modal"
              >
                ×
              </button>
            </div>

            <div className="export-modal-section">
              <h3>1. Data Selection</h3>

              <label className="export-radio-option">
                <input
                  type="radio"
                  name="exportScope"
                  value="all"
                  checked={exportScope === "all"}
                  onChange={(event) =>
                    setExportScope(event.target.value)
                  }
                />

                <span>
                  <strong>All Transactions</strong>
                  <small>
                    Download all available transaction records.
                  </small>
                </span>
              </label>

              <label className="export-radio-option">
                <input
                  type="radio"
                  name="exportScope"
                  value="filtered"
                  checked={exportScope === "filtered"}
                  onChange={(event) =>
                    setExportScope(event.target.value)
                  }
                />

                <span>
                  <strong>Currently Filtered Transactions</strong>
                  <small>
                    Download transactions based on the applied filters.
                  </small>
                </span>
              </label>
            </div>

            <div className="export-modal-section">
              <div className="export-column-heading">
                <h3>2. Select Columns</h3>

                <button
                  type="button"
                  className="text-button"
                  onClick={handleSelectAllExportColumns}
                >
                  {selectedExportColumns.length === EXPORT_COLUMNS.length
                    ? "Deselect All"
                    : "Select All"}
                </button>
              </div>

              <p className="export-column-count">
                {selectedExportColumns.length} of{" "}
                {EXPORT_COLUMNS.length} columns selected
              </p>

              <div className="export-column-list">
                {EXPORT_COLUMNS.map((column) => (
                  <label
                    className="export-checkbox-option"
                    key={column.key}
                  >
                    <input
                      type="checkbox"
                      checked={selectedExportColumns.includes(column.key)}
                      onChange={() =>
                        handleExportColumnChange(column.key)
                      }
                    />

                    <span>{column.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="export-format">
              <span>Export Format</span>
              <strong>CSV (.csv)</strong>
            </div>

            <div className="export-modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={() => setIsExportModalOpen(false)}
                disabled={isExporting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="primary-button"
                onClick={handleDownloadReport}
                disabled={
                  isExporting || selectedExportColumns.length === 0
                }
              >
                {isExporting ? "Downloading..." : "↓ Download Report"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;