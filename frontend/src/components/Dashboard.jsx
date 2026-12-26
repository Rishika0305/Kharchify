function Dashboard({ categories, menuItems, loading, categoriesLoading }) {
  return (
    <section className="dashboard-content">
      <h2>Dashboard Overview</h2>

      {loading || categoriesLoading ? (
        <p>Loading dashboard...</p>
      ) : (
        <div className="menu-grid">
          <div className="menu-card summary-card">
            <h4>Total Categories</h4>
            <h3>{categories.length}</h3>
          </div>

          <div className="menu-card summary-card">
            <h4>Total Menu Items</h4>
            <h3>{menuItems.length}</h3>
          </div>

          <div className="menu-card summary-card">
            <h4>Available Items</h4>
            <h3>{menuItems.filter((item) => item.is_available).length}</h3>
          </div>

          <div className="menu-card summary-card">
            <h4>Unavailable Items</h4>
            <h3>{menuItems.filter((item) => !item.is_available).length}</h3>
          </div>
        </div>
      )}

      <div className="menu-section welcome-section">
        <h3>Welcome to Kharchify!</h3>
      </div>
    </section>
  );
}

export default Dashboard;