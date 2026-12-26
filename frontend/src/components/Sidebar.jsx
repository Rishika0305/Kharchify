function Sidebar({ activePage, onNavigate, onAddCategory, onAddMenuItem }) {
  return (
    <aside className="sidebar">
      <h3>MENU DASHBOARD</h3>

      <nav>
        <button
          className={activePage === "dashboard" ? "nav-link active" : "nav-link"}
          onClick={() => onNavigate("dashboard")}
        >
          <span>▦</span> Dashboard
        </button>

        <button
          className={activePage === "add-category" ? "nav-link active" : "nav-link"}
          onClick={onAddCategory}
        >
          <span>＋</span> Add Category
        </button>

        <button
          className={activePage === "manage-categories" ? "nav-link active" : "nav-link"}
          onClick={() => onNavigate("manage-categories")}
        >
          <span>▤</span> Manage Categories
        </button>

        <button
          className={activePage === "add-menu-item" ? "nav-link active" : "nav-link"}
          onClick={onAddMenuItem}
        >
          <span>＋</span> Add Menu Item
        </button>

        <button
          className={activePage === "search-filter" ? "nav-link active" : "nav-link"}
          onClick={() => onNavigate("search-filter")}
        >
          <span>⌕</span> Search & Filter
        </button>

        <button
          className={activePage === "menu-items" ? "nav-link active" : "nav-link"}
          onClick={() => onNavigate("menu-items")}
        >
          <span>☷</span> Menu Items
        </button>
      </nav>
    </aside>
  );
}

export default Sidebar;