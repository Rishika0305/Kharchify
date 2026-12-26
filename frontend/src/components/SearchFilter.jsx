import MenuItemsList from "./MenuItemsList";

function SearchFilter({
  search,
  setSearch,
  categoryFilter,
  setCategoryFilter,
  availabilityFilter,
  setAvailabilityFilter,
  categories,
  menuItems,
  loading,
}) {
  return (
    <section className="menu-section">
      <h2>Search and Filter</h2>

      <div className="filter-section">
        <input
          placeholder="Search menu items..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        <select
          value={availabilityFilter}
          onChange={(e) => setAvailabilityFilter(e.target.value)}
        >
          <option value="">All Availability</option>
          <option value="true">Available</option>
          <option value="false">Unavailable</option>
        </select>
      </div>

      <h3>Search Results</h3>
      <MenuItemsList menuItems={menuItems} loading={loading} showActions={false} />
    </section>
  );
}

export default SearchFilter;