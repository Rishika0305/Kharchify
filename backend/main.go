package main

import (
	"fmt"
	"log"
	"net/http"
)

func main() {
	ConnectDB()

	http.HandleFunc("/api/categories", CategoriesHandler)
	http.HandleFunc("/api/categories/", CategoriesHandler)

	http.HandleFunc("/api/menu-items", func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
			getMenuItems(w, r)
		case http.MethodPost:
			createMenuItem(w, r)
		case http.MethodPut:
			updateMenuItem(w, r)
		case http.MethodDelete:
			deleteMenuItem(w, r)
		case http.MethodPatch:
			toggleMenuItemAvailability(w, r)
		default:
			http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		}
	})

	fmt.Println("Kharchify API running at http://localhost:8080")

	log.Fatal(http.ListenAndServe(":8080", enableCORS(http.DefaultServeMux)))
}

func enableCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "http://localhost:5173")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, PATCH, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}

		next.ServeHTTP(w, r)
	})
}
