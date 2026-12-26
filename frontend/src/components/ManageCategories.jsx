function ManageCategories({ categories, categoriesLoading, onEdit, onDelete }) {
  return (
    <section className="menu-section">
      <h2>Manage Categories</h2>

      {categoriesLoading ? (
        <p>Loading categories...</p>
      ) : categories.length === 0 ? (
        <p>No categories found.</p>
      ) : (
        <div className="menu-grid">
          {categories.map((category) => (
            <div className="menu-card" key={category.id}>
              <h4>{category.name}</h4>
              <p>{category.description}</p>

              <button onClick={() => onEdit(category)}>Edit</button>

              <button
                className="delete-button"
                onClick={() => onDelete(category.id)}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default ManageCategories;