package main

import (
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
)

type Category struct {
	ID          int    `json:"id"`
	Name        string `json:"name"`
	Description string `json:"description"`
}

func CategoriesHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	if r.URL.Path == "/api/categories" {
		if r.Method == http.MethodGet {
			rows, err := DB.Query(
				"SELECT id, name, COALESCE(description, '') FROM categories ORDER BY id",
			)
			if err != nil {
				http.Error(w, `{"error":"Unable to fetch categories"}`, 500)
				return
			}
			defer rows.Close()

			categories := []Category{}

			for rows.Next() {
				var c Category
				if err := rows.Scan(&c.ID, &c.Name, &c.Description); err != nil {
					http.Error(w, `{"error":"Unable to read categories"}`, 500)
					return
				}
				categories = append(categories, c)
			}

			json.NewEncoder(w).Encode(categories)
			return
		}

		// POST: Create category
		if r.Method == http.MethodPost {
			var c Category

			if err := json.NewDecoder(r.Body).Decode(&c); err != nil {
				http.Error(w, `{"error":"Invalid JSON"}`, 400)
				return
			}

			c.Name = strings.TrimSpace(c.Name)
			if c.Name == "" {
				http.Error(w, `{"error":"Category name is required"}`, 400)
				return
			}

			err := DB.QueryRow(
				"INSERT INTO categories (name, description) VALUES ($1, $2) RETURNING id",
				c.Name, c.Description,
			).Scan(&c.ID)

			if err != nil {
				http.Error(w, `{"error":"Unable to create category. Check whether the name already exists."}`, 400)
				return
			}

			w.WriteHeader(http.StatusCreated)
			json.NewEncoder(w).Encode(c)
			return
		}

		w.WriteHeader(http.StatusMethodNotAllowed)
		return
	}

	if strings.HasPrefix(r.URL.Path, "/api/categories/") {
		idText := strings.TrimPrefix(r.URL.Path, "/api/categories/")
		id, err := strconv.Atoi(idText)

		if err != nil || id <= 0 {
			http.Error(w, `{"error":"Invalid category ID"}`, 400)
			return
		}

		switch r.Method {

		case http.MethodPut:
			var c Category

			if err := json.NewDecoder(r.Body).Decode(&c); err != nil {
				http.Error(w, `{"error":"Invalid JSON"}`, 400)
				return
			}

			c.Name = strings.TrimSpace(c.Name)
			if c.Name == "" {
				http.Error(w, `{"error":"Category name is required"}`, 400)
				return
			}

			result, err := DB.Exec(
				"UPDATE categories SET name=$1, description=$2 WHERE id=$3",
				c.Name, c.Description, id,
			)

			if err != nil {
				http.Error(w, `{"error":"Unable to update category"}`, 400)
				return
			}

			count, _ := result.RowsAffected()
			if count == 0 {
				http.Error(w, `{"error":"Category not found"}`, 404)
				return
			}

			json.NewEncoder(w).Encode(map[string]string{
				"message": "Category updated successfully",
			})

		case http.MethodDelete:
			result, err := DB.Exec(
				"DELETE FROM categories WHERE id=$1", id,
			)

			if err != nil {
				http.Error(w, `{"error":"Cannot delete category. It may contain menu items."}`, 409)
				return
			}

			count, _ := result.RowsAffected()
			if count == 0 {
				http.Error(w, `{"error":"Category not found"}`, 404)
				return
			}

			json.NewEncoder(w).Encode(map[string]string{
				"message": "Category deleted successfully",
			})

		default:
			w.WriteHeader(http.StatusMethodNotAllowed)
		}
		return
	}

	http.NotFound(w, r)
}
