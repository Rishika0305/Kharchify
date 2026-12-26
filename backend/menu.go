package main

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
)

type MenuItem struct {
	ID           int     `json:"id"`
	Name         string  `json:"name"`
	Description  string  `json:"description"`
	CategoryID   int     `json:"category_id"`
	CategoryName string  `json:"category_name"`
	Price        float64 `json:"price"`
	IsAvailable  bool    `json:"is_available"`
}

func writeMenuError(w http.ResponseWriter, message string, status int) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(map[string]string{
		"error": message,
	})
}

// POST: Create Menu Item
func createMenuItem(w http.ResponseWriter, r *http.Request) {
	var item MenuItem

	err := json.NewDecoder(r.Body).Decode(&item)
	if err != nil {
		writeMenuError(w, "Invalid JSON", http.StatusBadRequest)
		return
	}

	item.Name = strings.TrimSpace(item.Name)

	if item.Name == "" || item.CategoryID <= 0 || item.Price < 0 {
		writeMenuError(w, "Invalid menu item details", http.StatusBadRequest)
		return
	}

	var categoryExists bool
	err = DB.QueryRow(
		"SELECT EXISTS(SELECT 1 FROM categories WHERE id=$1)",
		item.CategoryID,
	).Scan(&categoryExists)

	if err != nil {
		writeMenuError(w, "Database error", http.StatusInternalServerError)
		return
	}

	if !categoryExists {
		writeMenuError(w, "Category not found", http.StatusBadRequest)
		return
	}

	err = DB.QueryRow(
		`INSERT INTO menu_items
		(name, description, category_id, price, is_available)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING id`,
		item.Name,
		item.Description,
		item.CategoryID,
		item.Price,
		item.IsAvailable,
	).Scan(&item.ID)

	if err != nil {
		writeMenuError(w, "Failed to create menu item", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(item)
}

func getMenuItems(w http.ResponseWriter, r *http.Request) {
	search := strings.TrimSpace(r.URL.Query().Get("search"))
	categoryID := r.URL.Query().Get("category_id")
	availability := r.URL.Query().Get("is_available")

	query := `
    SELECT m.id, m.name, m.description, m.category_id,
           c.name, m.price, m.is_available
    FROM menu_items m
    JOIN categories c ON m.category_id = c.id
    WHERE m.name ILIKE $1
`
	args := []interface{}{"%" + search + "%"}
	argCount := 1

	if categoryID != "" {
		id, err := strconv.Atoi(categoryID)
		if err != nil || id <= 0 {
			writeMenuError(w, "Invalid category ID", http.StatusBadRequest)
			return
		}

		argCount++
		query += " AND m.category_id = $" + strconv.Itoa(argCount)
		args = append(args, id)
	}

	if availability != "" {
		value, err := strconv.ParseBool(availability)
		if err != nil {
			writeMenuError(w, "Invalid availability value", http.StatusBadRequest)
			return
		}

		argCount++
		query += " AND m.is_available = $" + strconv.Itoa(argCount)
		args = append(args, value)
	}

	query += " ORDER BY m.id"

	rows, err := DB.Query(query, args...)
	if err != nil {
		writeMenuError(w, "Failed to fetch menu items", http.StatusInternalServerError)
		return
	}
	defer rows.Close()

	items := []MenuItem{}

	for rows.Next() {
		var item MenuItem
		err := rows.Scan(
			&item.ID,
			&item.Name,
			&item.Description,
			&item.CategoryID,
			&item.CategoryName,
			&item.Price,
			&item.IsAvailable,
		)

		if err != nil {
			writeMenuError(w, "Failed to read menu items", http.StatusInternalServerError)
			return
		}

		items = append(items, item)
	}

	if err := rows.Err(); err != nil {
		writeMenuError(w, "Failed to read menu items", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(items)
}

func updateMenuItem(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(r.URL.Query().Get("id"))

	if err != nil || id <= 0 {
		writeMenuError(w, "Invalid menu item ID", http.StatusBadRequest)
		return
	}

	var item MenuItem

	err = json.NewDecoder(r.Body).Decode(&item)
	if err != nil {
		writeMenuError(w, "Invalid JSON", http.StatusBadRequest)
		return
	}

	item.Name = strings.TrimSpace(item.Name)

	if item.Name == "" || item.CategoryID <= 0 || item.Price < 0 {
		writeMenuError(w, "Invalid menu item details", http.StatusBadRequest)
		return
	}

	var categoryExists bool
	err = DB.QueryRow(
		"SELECT EXISTS(SELECT 1 FROM categories WHERE id=$1)",
		item.CategoryID,
	).Scan(&categoryExists)

	if err != nil {
		writeMenuError(w, "Database error", http.StatusInternalServerError)
		return
	}

	if !categoryExists {
		writeMenuError(w, "Category not found", http.StatusBadRequest)
		return
	}

	result, err := DB.Exec(`
		UPDATE menu_items
		SET name=$1,
		    description=$2,
		    category_id=$3,
		    price=$4,
		    is_available=$5
		WHERE id=$6
	`,
		item.Name,
		item.Description,
		item.CategoryID,
		item.Price,
		item.IsAvailable,
		id,
	)

	if err != nil {
		writeMenuError(w, "Failed to update menu item", http.StatusInternalServerError)
		return
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		writeMenuError(w, "Failed to verify update", http.StatusInternalServerError)
		return
	}

	if rowsAffected == 0 {
		writeMenuError(w, "Menu item not found", http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{
		"message": "Menu item updated successfully",
	})
}

func deleteMenuItem(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(r.URL.Query().Get("id"))

	if err != nil || id <= 0 {
		writeMenuError(w, "Invalid menu item ID", http.StatusBadRequest)
		return
	}

	result, err := DB.Exec(
		"DELETE FROM menu_items WHERE id=$1",
		id,
	)

	if err != nil {
		writeMenuError(w, "Failed to delete menu item", http.StatusInternalServerError)
		return
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		writeMenuError(w, "Failed to verify deletion", http.StatusInternalServerError)
		return
	}

	if rowsAffected == 0 {
		writeMenuError(w, "Menu item not found", http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{
		"message": "Menu item deleted successfully",
	})
}

func toggleMenuItemAvailability(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(r.URL.Query().Get("id"))

	if err != nil || id <= 0 {
		writeMenuError(w, "Invalid menu item ID", http.StatusBadRequest)
		return
	}

	var isAvailable bool

	err = DB.QueryRow(`
		UPDATE menu_items
		SET is_available = NOT is_available
		WHERE id = $1
		RETURNING is_available
	`, id).Scan(&isAvailable)

	if err != nil {
		writeMenuError(w, "Menu item not found or database error", http.StatusNotFound)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"message":      "Availability updated successfully",
		"is_available": isAvailable,
	})
}
