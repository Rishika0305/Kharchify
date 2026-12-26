package main

import (
	"database/sql"
	"fmt"
	"log"
	"os"

	_ "github.com/lib/pq"
)

var DB *sql.DB

func ConnectDB() {
	password := os.Getenv("DB_PASSWORD")

	if password == "" {
		log.Fatal("DB_PASSWORD environment variable is not set")
	}

	connStr := fmt.Sprintf(
		"host=localhost port=5432 user=postgres password=%s dbname=kharchify_db sslmode=disable",
		password,
	)

	var err error
	DB, err = sql.Open("postgres", connStr)

	if err != nil {
		log.Fatal("Database connection error:", err)
	}

	err = DB.Ping()

	if err != nil {
		log.Fatal("Database is not reachable:", err)
	}

	fmt.Println("PostgreSQL Connected Successfully!")
}
