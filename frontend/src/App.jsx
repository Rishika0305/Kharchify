import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState(
  () => window.location.hash.replace("#", "") || "dashboard"
);

  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);

  const [categoryForm, setCategoryForm] = useState({
    name: "",
    description: "",
  });

  const [form, setForm] = useState({
    name: "",
    description: "",
    category_id: "",
    price: "",
    is_available: true,
  });

  const [loading, setLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categorySaving, setCategorySaving] = useState(false);
  const [menuSaving, setMenuSaving] = useState(false);

  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("");

  const [message, setMessage] = useState("");

  const API = "http://localhost:8080/api";

  async function fetchCategories() {
    try {
      setCategoriesLoading(true);
      const response = await fetch(`${API}/categories`);

      if (!response.ok) {
        throw new Error("Failed to load categories");
      }

      const data = await response.json();
      setCategories(Array.isArray(data) ? data : []);
    } catch (error) {
      setMessage("Could not load categories.");
    } finally {
      setCategoriesLoading(false);
    }
  }

  async function fetchMenuItems() {
    try {
      setLoading(true);

      const params = new URLSearchParams();

      if (search) params.append("search", search);
      if (categoryFilter) params.append("category_id", categoryFilter);

      if (availabilityFilter !== "") {
        params.append("is_available", availabilityFilter);
      }

      const response = await fetch(
        `${API}/menu-items?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error("Failed to load menu items");
      }

      const data = await response.json();
      setMenuItems(Array.isArray(data) ? data : []);
    } catch (error) {
      setMessage("Could not load menu items.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchMenuItems();
  }, [search, categoryFilter, availabilityFilter]);

  function resetCategoryForm() {
    setEditingCategoryId(null);
    setCategoryForm({
      name: "",
      description: "",
    });
  }

  function resetMenuForm() {
    setEditingId(null);
    setForm({
      name: "",
      description: "",
      category_id: "",
      price: "",
      is_available: true,
    });
  }

  function navigate(page) {
  if (page !== "search-filter") {
    setSearch("");
    setCategoryFilter("");
    setAvailabilityFilter("");
  }

  setActivePage(page);
  setMessage("");
  window.location.hash = page;
}

  function editCategory(category) {
    setEditingCategoryId(category.id);

    setCategoryForm({
      name: category.name,
      description: category.description || "",
    });

    navigate("add-category");
    setMessage("Editing category...");
  }

  async function handleCategorySubmit(e) {
    e.preventDefault();

    if (!categoryForm.name.trim()) {
      setMessage("Category name is required.");
      return;
    }

    try {
      setCategorySaving(true);

      const response = await fetch(
        `${API}/categories${editingCategoryId ? `/${editingCategoryId}` : ""}`,
        {
          method: editingCategoryId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(categoryForm),
        }
      );

      if (!response.ok) {
        setMessage(
          "Failed to save category. Check whether the name already exists."
        );
        return;
      }

      setMessage(
        editingCategoryId
          ? "Category updated successfully!"
          : "Category added successfully!"
      );

      resetCategoryForm();

      await fetchCategories();
      await fetchMenuItems();
    } catch (error) {
      setMessage("Could not connect to the backend.");
    } finally {
      setCategorySaving(false);
    }
  }

  async function deleteCategory(id) {
    if (!window.confirm("Are you sure you want to delete this category?")) {
      return;
    }

    try {
      const response = await fetch(`${API}/categories/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setMessage("Category deleted successfully!");
        await fetchCategories();
      } else {
        setMessage("Cannot delete category. It may contain menu items.");
      }
    } catch (error) {
      setMessage("Could not connect to the backend.");
    }
  }

  function handleChange(e) {
    const { name, value, type, checked } = e.target;

    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.name.trim()) {
      setMessage("Item name is required.");
      return;
    }

    if (!form.category_id) {
      setMessage("Please select a category.");
      return;
    }

    if (
      form.price === "" ||
      Number(form.price) < 0 ||
      !Number.isFinite(Number(form.price))
    ) {
      setMessage("Please enter a valid price greater than or equal to zero.");
      return;
    }

    try {
      setMenuSaving(true);

      const response = await fetch(
        `${API}/menu-items${editingId ? `?id=${editingId}` : ""}`,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...form,
            category_id: Number(form.category_id),
            price: Number(form.price),
          }),
        }
      );

      if (!response.ok) {
        setMessage(
          editingId
            ? "Failed to update menu item."
            : "Failed to add menu item."
        );
        return;
      }

      setMessage(
        editingId
          ? "Menu item updated successfully!"
          : "Menu item added successfully!"
      );

      resetMenuForm();
      await fetchMenuItems();
    } catch (error) {
      setMessage("Could not connect to the backend.");
    } finally {
      setMenuSaving(false);
    }
  }

  function editMenuItem(item) {
    setEditingId(item.id);

    setForm({
      name: item.name,
      description: item.description || "",
      category_id: String(item.category_id),
      price: String(item.price),
      is_available: item.is_available,
    });

    navigate("add-menu-item");
    setMessage("Editing menu item...");
  }

  async function toggleAvailability(id) {
    try {
      const response = await fetch(`${API}/menu-items?id=${id}`, {
        method: "PATCH",
      });

      if (response.ok) {
        setMessage("Availability updated successfully!");
        await fetchMenuItems();
      } else {
        setMessage("Failed to update availability.");
      }
    } catch (error) {
      setMessage("Could not connect to the backend.");
    }
  }

  async function deleteMenuItem(id) {
    if (!window.confirm("Are you sure you want to delete this item?")) {
      return;
    }

    try {
      const response = await fetch(`${API}/menu-items?id=${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setMessage("Menu item deleted successfully!");
        await fetchMenuItems();
      } else {
        setMessage("Failed to delete menu item.");
      }
    } catch (error) {
      setMessage("Could not connect to the backend.");
    }
  }

  function renderMenuItems(showActions = true) {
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
                item.is_available
                  ? "status available"
                  : "status unavailable"
              }
            >
              Status: {item.is_available ? "Available" : "Unavailable"}
            </p>

            {showActions && (
            <div className="card-actions">
              <button onClick={() => editMenuItem(item)}>Edit</button>

              <button onClick={() => toggleAvailability(item.id)}>
                Toggle Availability
              </button>

              <button
                className="delete-button"
                onClick={() => deleteMenuItem(item.id)}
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

  return (
    <div className="app">
      <header className="header">
        <h1>Kharchify</h1>
        <p>Restaurant Menu Management</p>
      </header>

      <div className="dashboard-layout">
        <aside className="sidebar">
          <h3>MENU DASHBOARD</h3>

          <nav>
            <button
              className={activePage === "dashboard" ? "nav-link active" : "nav-link"}
              onClick={() => navigate("dashboard")}
            >
              <span>▦</span> Dashboard
            </button>

            <button
              className={activePage === "add-category" ? "nav-link active" : "nav-link"}
              onClick={() => {
                resetCategoryForm();
                navigate("add-category");
              }}
            >
              <span>＋</span> Add Category
            </button>

            <button
              className={activePage === "manage-categories" ? "nav-link active" : "nav-link"}
              onClick={() => navigate("manage-categories")}
            >
              <span>▤</span> Manage Categories
            </button>

            <button
              className={activePage === "add-menu-item" ? "nav-link active" : "nav-link"}
              onClick={() => {
                resetMenuForm();
                navigate("add-menu-item");
              }}
            >
              <span>＋</span> Add Menu Item
            </button>

            <button
              className={activePage === "search-filter" ? "nav-link active" : "nav-link"}
              onClick={() => navigate("search-filter")}
            >
              <span>⌕</span> Search & Filter
            </button>

            <button
              className={activePage === "menu-items" ? "nav-link active" : "nav-link"}
              onClick={() => navigate("menu-items")}
            >
              <span>☷</span> Menu Items
            </button>
          </nav>
        </aside>

        <main className="container">
          {message && (
            <p
              className={`message ${
                /failed|error|required|cannot|could not/i.test(message)
                  ? "error"
                  : ""
              }`}
            >
              {message}
            </p>
          )}

          {activePage === "dashboard" && (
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
                    <h3>
                      {menuItems.filter((item) => item.is_available).length}
                    </h3>
                  </div>

                  <div className="menu-card summary-card">
                    <h4>Unavailable Items</h4>
                    <h3>
                      {menuItems.filter((item) => !item.is_available).length}
                    </h3>
                  </div>
                </div>
              )}

              <div className="menu-section welcome-section">
                <h3>Welcome to Kharchify!</h3>
              </div>
            </section>
          )}

          {activePage === "add-category" && (
            <section className="form-section">
              <h2>{editingCategoryId ? "Edit Category" : "Add New Category"}</h2>

              <form onSubmit={handleCategorySubmit}>
                <input
                  name="name"
                  placeholder="Category name"
                  value={categoryForm.name}
                  onChange={(e) =>
                    setCategoryForm({
                      ...categoryForm,
                      name: e.target.value,
                    })
                  }
                  required
                />

                <input
                  name="description"
                  placeholder="Category description"
                  value={categoryForm.description}
                  onChange={(e) =>
                    setCategoryForm({
                      ...categoryForm,
                      description: e.target.value,
                    })
                  }
                />

                <button type="submit" disabled={categorySaving}>
                  {categorySaving
                    ? "Saving..."
                    : editingCategoryId
                    ? "Update Category"
                    : "Add Category"}
                </button>

                {editingCategoryId && (
                  <button type="button" onClick={resetCategoryForm}>
                    Cancel
                  </button>
                )}
              </form>
            </section>
          )}

          {activePage === "manage-categories" && (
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

                      <button onClick={() => editCategory(category)}>
                        Edit
                      </button>

                      <button
                        className="delete-button"
                        onClick={() => deleteCategory(category.id)}
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {activePage === "add-menu-item" && (
            <section className="form-section">
              <h2>{editingId ? "Edit Menu Item" : "Add New Menu Item"}</h2>

              <form onSubmit={handleSubmit}>
                <input
                  name="name"
                  placeholder="Item name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />

                <input
                  name="description"
                  placeholder="Description"
                  value={form.description}
                  onChange={handleChange}
                />

                <select
                  name="category_id"
                  value={form.category_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select category</option>

                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>

                <input
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Price"
                  value={form.price}
                  onChange={handleChange}
                  required
                />

                <label className="availability">
                  <input
                    type="checkbox"
                    name="is_available"
                    checked={form.is_available}
                    onChange={handleChange}
                  />
                  Available
                </label>

                <button type="submit" disabled={menuSaving}>
                  {menuSaving
                    ? "Saving..."
                    : editingId
                    ? "Update Menu Item"
                    : "Add Menu Item"}
                </button>

                {editingId && (
                  <button type="button" onClick={resetMenuForm}>
                    Cancel
                  </button>
                )}
              </form>
            </section>
          )}

          {activePage === "search-filter" && (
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
              {renderMenuItems(false)}
            </section>
          )}

          {activePage === "menu-items" && (
            <section className="menu-section">
              <h2>Menu Items</h2>
              {renderMenuItems()}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;