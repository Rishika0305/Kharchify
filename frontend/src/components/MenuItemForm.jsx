function MenuItemForm({
  editingId,
  form,
  categories,
  menuSaving,
  onChange,
  onSubmit,
  onCancel,
}) {
  return (
    <section className="form-section">
      <h2>{editingId ? "Edit Menu Item" : "Add New Menu Item"}</h2>

      <form onSubmit={onSubmit}>
        <input
          name="name"
          placeholder="Item name"
          value={form.name}
          onChange={onChange}
          required
        />

        <input
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={onChange}
        />

        <select
          name="category_id"
          value={form.category_id}
          onChange={onChange}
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
          onChange={onChange}
          required
        />

        <label className="availability">
          <input
            type="checkbox"
            name="is_available"
            checked={form.is_available}
            onChange={onChange}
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
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </form>
    </section>
  );
}

export default MenuItemForm;