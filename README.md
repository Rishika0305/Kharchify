# Kharchify – Restaurant Menu Management

A full-stack restaurant menu management application built using React.js, Go, and PostgreSQL.

## Features

- Category management (Create, Read, Update, Delete)
- Menu item management (Create, Read, Update, Delete)
- Assign menu items to categories
- Toggle menu item availability
- Search menu items by name
- Filter by category and availability
- Form validation and error handling
- Loading and empty states
- Responsive user interface

## Technology Stack

- **Frontend:** React.js, JavaScript, HTML, CSS, Vite
- **Backend:** Go (Golang), REST API
- **Database:** PostgreSQL

## Project Structure

~~~text
kharchify/
├── backend/
│   ├── main.go
│   ├── db.go
│   ├── category.go
│   ├── menu.go
│   ├── schema.sql
│   ├── go.mod
│   └── go.sum
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   └── package.json
├── screenshots/
│   ├── dashboard.png
│   ├── add-category.png
│   ├── manage-categories.png
│   ├── add-menu-item.png
│   ├── search-filter.png
│   └── menu-items.png
├── .gitignore
└── README.md
~~~

## Database Setup

1. Create PostgreSQL database:

~~~sql
CREATE DATABASE kharchify_db;
~~~

2. Run the schema file:

~~~bash
psql -U postgres -d kharchify_db -f backend/schema.sql
~~~

## Backend Setup

Set your PostgreSQL password as an environment variable:

Windows PowerShell:
~~~powershell
$env:DB_PASSWORD="your_postgres_password"
~~~

Mac / Linux:
~~~bash
export DB_PASSWORD="your_postgres_password"
~~~

Then run:

~~~bash
cd backend
go mod tidy
go run .
~~~

Backend runs on: http://localhost:8080

## Frontend Setup

~~~bash
cd frontend
npm install
npm run dev
~~~

Frontend runs on: http://localhost:5173

## API Endpoints

### Categories
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create category
- `PUT /api/categories/{id}` - Update category
- `DELETE /api/categories/{id}` - Delete category

### Menu Items
- `GET /api/menu-items` - Get all menu items
- `POST /api/menu-items` - Create menu item
- `PUT /api/menu-items` - Update menu item
- `DELETE /api/menu-items` - Delete menu item
- `PATCH /api/menu-items` - Toggle availability

## Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Add Category
![Add Category](screenshots/add-category.png)

### Manage Categories
![Manage Categories](screenshots/manage-categories.png)

### Add Menu Item
![Add Menu Item](screenshots/add-menu-item.png)

### Search & Filter
![Search & Filter](screenshots/search-filter.png)

### Menu Items
![Menu Items](screenshots/menu-items.png)

## Author

Rishika Vangala  
Full Stack Development Intern Assessment - Kharchify