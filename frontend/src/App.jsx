import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api/v1/saved-filters";
const UPDATE_URL =
  "http://localhost:5000/api/v1/processes/update-saved-filter";

function App() {
  const [filters, setFilters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingFilter, setEditingFilter] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  const [formData, setFormData] = useState({
    filter_name: "",
    date_from: "",
    date_to: "",
    item_name: "",
    transaction_type: "All",
  });

  // Reset form
  const resetForm = () => {
    setFormData({
      filter_name: "",
      date_from: "",
      date_to: "",
      item_name: "",
      transaction_type: "All",
    });
  };

  // Convert database date to local YYYY-MM-DD
  const toInputDate = (date) => {
    if (!date) return "";

    const parsed = new Date(date);
    const year = parsed.getFullYear();
    const month = String(parsed.getMonth() + 1).padStart(2, "0");
    const day = String(parsed.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Format date for display
  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-GB");
  };

  // Retrieve saved filters
  const fetchFilters = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to retrieve saved filters"
        );
      }

      setFilters(result.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFilters();
  }, []);

  // Open create form
  const handleCreate = () => {
    setEditingFilter(null);
    setIsCreating(true);
    resetForm();
    setNotice(null);
  };

  // Open edit form
  const handleEdit = (filter) => {
    setIsCreating(false);
    setEditingFilter(filter);

    setFormData({
      filter_name: filter.filter_name || "",
      date_from: toInputDate(filter.date_from),
      date_to: toInputDate(filter.date_to),
      item_name: filter.item_name || "",
      transaction_type: filter.transaction_type || "All",
    });

    setNotice(null);
  };

  // Handle input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Submit create or update request
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!isCreating && !editingFilter) return;

    try {
      setSaving(true);
      setNotice(null);

      const userId = 1;
      const isCreateMode = isCreating;

      const url = isCreateMode
        ? `${API_URL}/${userId}`
        : `${UPDATE_URL}/${userId}/${editingFilter.filter_id}`;

      const response = await fetch(url, {
        method: isCreateMode ? "POST" : "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        const errorMessage =
          result.errors?.join(", ") ||
          result.message ||
          "Failed to save saved report filter";

        throw new Error(errorMessage);
      }

      setNotice({
        type: "success",
        message: isCreateMode
          ? "SUCCESS: Saved report filter created successfully!"
          : "SUCCESS: Saved report filter updated successfully!",
      });

      setEditingFilter(null);
      setIsCreating(false);
      resetForm();

      await fetchFilters();

    } catch (err) {
      setNotice({
        type: "error",
        message: `FAILED: ${err.message}`,
      });
    } finally {
      setSaving(false);
    }
  };

  // Cancel create or edit
  const handleCancel = () => {
    setEditingFilter(null);
    setIsCreating(false);
    resetForm();
    setNotice(null);
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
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

          <div className="menu-item">
            <span>▦</span>
            Dashboard
          </div>

          <div className="menu-item active">
            <span>▤</span>
            Reports
          </div>

          <div className="menu-item">
            <span>◷</span>
            Saved Filters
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

      {/* Main Content */}
      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="breadcrumb">WMS / Reports</span>
            <h3>Reporting Management</h3>
          </div>

          <div className="topbar-user">
            <span className="notification">♧</span>
            <div className="avatar small">S</div>
          </div>
        </header>

        <section className="content">
          <div className="page-heading">
            <div>
              <h1>Saved Report Filters</h1>
              <p>
                Manage and update your saved report filter configurations.
              </p>
            </div>

            <button
              className="primary-button"
              onClick={handleCreate}
              disabled={saving}
            >
              + Create New Filter
            </button>
          </div>

          {/* Notification */}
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

          {/* Summary Cards */}
          <div className="summary-cards">
            <div className="summary-card">
              <span>Total Saved Filters</span>
              <h2>{filters.length}</h2>
              <p>Available configurations</p>
            </div>

            <div className="summary-card">
              <span>Last Updated</span>
              <h2>
                {filters.length > 0
                  ? formatDate(filters[0].updated_at)
                  : "-"}
              </h2>
              <p>Latest filter modification</p>
            </div>

            <div className="summary-card">
              <span>Account Role</span>
              <h2>Supervisor</h2>
              <p>Warehouse access</p>
            </div>
          </div>

          {/* Create and Edit Form */}
          {(editingFilter || isCreating) && (
            <div className="edit-section">
              <div className="edit-heading">
                <div>
                  <h2>
                    {isCreating
                      ? "Create New Saved Report Filter"
                      : "Edit Saved Report Filter"}
                  </h2>

                  <p>
                    {isCreating
                      ? "Enter the configuration for your new saved report filter."
                      : "Update the configuration of your saved report filter."}
                  </p>
                </div>

                {editingFilter && (
                  <span className="filter-id">
                    Filter ID: {editingFilter.filter_id}
                  </span>
                )}
              </div>

              <form onSubmit={handleSubmit}>
                <div className="form-grid">
                  <div className="form-group full-width">
                    <label>Filter Name</label>
                    <input
                      type="text"
                      name="filter_name"
                      value={formData.filter_name}
                      onChange={handleChange}
                      maxLength="100"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Date From</label>
                    <input
                      type="date"
                      name="date_from"
                      value={formData.date_from}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Date To</label>
                    <input
                      type="date"
                      name="date_to"
                      value={formData.date_to}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Item Name</label>
                    <input
                      type="text"
                      name="item_name"
                      value={formData.item_name}
                      onChange={handleChange}
                      maxLength="100"
                      placeholder="Enter product name"
                    />
                  </div>

                  <div className="form-group">
                    <label>Transaction Type</label>
                    <select
                      name="transaction_type"
                      value={formData.transaction_type}
                      onChange={handleChange}
                      required
                    >
                      <option value="All">All</option>
                      <option value="Inbound">Inbound</option>
                      <option value="Outbound">Outbound</option>
                    </select>
                  </div>
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    className="cancel-button"
                    onClick={handleCancel}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="primary-button"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : isCreating
                      ? "Create Filter"
                      : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Saved Filters Table */}
          <div className="table-section">
            <div className="section-heading">
              <div>
                <h2>Saved Filters</h2>
                <p>
                  List of your saved report configurations.
                </p>
              </div>
            </div>

            {loading && (
              <div className="status-message">
                Loading saved report filters...
              </div>
            )}

            {!loading && error && (
              <div className="status-message error-message">
                <strong>FAILED</strong>
                <p>{error}</p>
              </div>
            )}

            {!loading && !error && filters.length === 0 && (
              <div className="status-message">
                No saved report filters found.
              </div>
            )}

            {!loading && !error && filters.length > 0 && (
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
                          <button
                            className="edit-button"
                            onClick={() => handleEdit(filter)}
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;