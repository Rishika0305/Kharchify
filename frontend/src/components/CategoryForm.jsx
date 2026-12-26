function CategoryForm({
  editingCategoryId,
  categoryForm,
  setCategoryForm,
  categorySaving,
  onSubmit,
  onCancel,
}) {
  return (
    <section className="form-section">
      <h2>{editingCategoryId ? "Edit Category" : "Add New Category"}</h2>

      <form onSubmit={onSubmit}>
        <input
          name="name"
          placeholder="Category name"
          value={categoryForm.name}
          onChange={(e) =>
            setCategoryForm({ ...categoryForm, name: e.target.value })
          }
          required
        />

        <input
          name="description"
          placeholder="Category description"
          value={categoryForm.description}
          onChange={(e) =>
            setCategoryForm({ ...categoryForm, description: e.target.value })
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
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </form>
    </section>
  );
}

export default CategoryForm;