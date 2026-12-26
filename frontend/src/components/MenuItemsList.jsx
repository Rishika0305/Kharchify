function MenuItemsList({
  menuItems,
  loading,
  showActions = true,
  onEdit,
  onToggle,
  onDelete,
}) {
  if (loading) {
    return <p>Loading menu items...</p>;
  }

  if (menuItems.length === 0) {
    return <p>No menu items found.</p>;
  }

  return (
    <div className="menu-grid">
      {menuItems.map((item) => (
        <div className="menu-card" key={item.id}>
          <h4>{item.name}</h4>
          <p>{item.description}</p>
          <p>Category: {item.category_name}</p>
          <h3>₹{item.price}</h3>

          <p
            className={
              item.is_available ? "status available" : "status unavailable"
            }
          >
            Status: {item.is_available ? "Available" : "Unavailable"}
          </p>

          {showActions && (
            <div className="card-actions">
              <button onClick={() => onEdit(item)}>Edit</button>
              <button onClick={() => onToggle(item.id)}>
                Toggle Availability
              </button>
              <button
                className="delete-button"
                onClick={() => onDelete(item.id)}
              >
                Delete
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default MenuItemsList;