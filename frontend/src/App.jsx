import { useEffect, useState } from "react";
import "./App.css";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import ManageCategories from "./components/ManageCategories";
import CategoryForm from "./components/CategoryForm";
import MenuItemForm from "./components/MenuItemForm";
import MenuItemsList from "./components/MenuItemsList";
import SearchFilter from "./components/SearchFilter";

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

  return (
    <div className="app">
      <header className="header">
        <h1>Kharchify</h1>
        <p>Restaurant Menu Management</p>
      </header>

      <div className="dashboard-layout">
        <Sidebar
          activePage={activePage}
          onNavigate={navigate}
          onAddCategory={() => {
            resetCategoryForm();
            navigate("add-category");
          }}
          onAddMenuItem={() => {
            resetMenuForm();
            navigate("add-menu-item");
          }}
        />
        <main className="container">
          {message && (
            <p
              className={`message ${/failed|error|required|cannot|could not/i.test(message)
                  ? "error"
                  : ""
                }`}
            >
              {message}
            </p>
          )}

          {activePage === "dashboard" && (
            <Dashboard
              categories={categories}
              menuItems={menuItems}
              loading={loading}
              categoriesLoading={categoriesLoading}
            />
          )}

          {activePage === "add-category" && (
            <CategoryForm
              editingCategoryId={editingCategoryId}
              categoryForm={categoryForm}
              setCategoryForm={setCategoryForm}
              categorySaving={categorySaving}
              onSubmit={handleCategorySubmit}
              onCancel={resetCategoryForm}
            />
          )}

          {activePage === "manage-categories" && (
            <ManageCategories
              categories={categories}
              categoriesLoading={categoriesLoading}
              onEdit={editCategory}
              onDelete={deleteCategory}
            />
          )}

          {activePage === "add-menu-item" && (
            <MenuItemForm
              editingId={editingId}
              form={form}
              categories={categories}
              menuSaving={menuSaving}
              onChange={handleChange}
              onSubmit={handleSubmit}
              onCancel={resetMenuForm}
            />
          )}

          {activePage === "search-filter" && (
            <SearchFilter
              search={search}
              setSearch={setSearch}
              categoryFilter={categoryFilter}
              setCategoryFilter={setCategoryFilter}
              availabilityFilter={availabilityFilter}
              setAvailabilityFilter={setAvailabilityFilter}
              categories={categories}
              menuItems={menuItems}
              loading={loading}
            />
          )}

          {activePage === "menu-items" && (
            <section className="menu-section">
              <h2>Menu Items</h2>
              <MenuItemsList
                menuItems={menuItems}
                loading={loading}
                onEdit={editMenuItem}
                onToggle={toggleAvailability}
                onDelete={deleteMenuItem}
              />
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;