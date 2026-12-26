# Kharchify - Restaurant Menu Management

A full-stack restaurant menu management application built using React.js, Go, and PostgreSQL.

This module allows a restaurant team to manage menu categories and menu items through a clean web interface backed by a REST API.

## Features

- Category management (Create, Read, Update, Delete)
- Menu item management (Create, Read, Update, Delete)
- Assign menu items to categories
- Toggle menu item availability
- Search menu items by name
- Filter by category and availability
- Form validation and error handling
- Loading, empty, success, and error states
- Responsive user interface

## Technology Stack

- **Frontend:** React.js, JavaScript, HTML, CSS, Vite
- **Backend:** Go (Golang), REST API
- **Database:** PostgreSQL

## Project Structure

```text
kharchify/
- backend/
    - main.go
    - db.go
    - category.go
    - menu.go
    - schema.sql
    - go.mod
    - go.sum
- frontend/
    - src/
        - components/
            - Sidebar.jsx
            - Dashboard.jsx
            - CategoryForm.jsx
            - ManageCategories.jsx
            - MenuItemForm.jsx
            - MenuItemsList.jsx
            - SearchFilter.jsx
        - App.jsx
        - App.css
        - main.jsx
    - package.json
- screenshots/
    - dashboard.png
    - add-category.png
    - manage-categories.png
    - add-menu-item.png
    - search-filter.png
    - menu-items.png
- .gitignore
- README.md
```

## Database Setup

1. Create PostgreSQL database:

```sql
CREATE DATABASE kharchify_db;
```

2. Run the schema file:

```bash
psql -U postgres -d kharchify_db -f backend/schema.sql
```

## Backend Setup

Set your PostgreSQL password as an environment variable:

Windows PowerShell:
```powershell
$env:DB_PASSWORD="your_postgres_password"
```

Mac / Linux:
```bash
export DB_PASSWORD="your_postgres_password"
```

Then run:

```bash
cd backend
go mod tidy
go run .
```

Backend runs on: http://localhost:8080

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on: http://localhost:5173

## API Endpoints

### Categories

- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create category
- `PUT /api/categories/{id}` - Update category
- `DELETE /api/categories/{id}` - Delete category

Example request to create a category:

```http
POST /api/categories
Content-Type: application/json
```

```json
{
  "name": "Breakfast",
  "description": "Morning food items"
}
```

Example response:

```json
{
  "id": 1,
  "name": "Breakfast",
  "description": "Morning food items"
}
```

### Menu Items

- `GET /api/menu-items` - Get all menu items
- `GET /api/menu-items?search=dosa` - Search menu items by name
- `GET /api/menu-items?category_id=1` - Filter by category
- `GET /api/menu-items?is_available=true` - Filter by availability
- `GET /api/menu-items?search=dosa&category_id=1&is_available=true` - Search and filter together
- `POST /api/menu-items` - Create menu item
- `PUT /api/menu-items?id={id}` - Update menu item
- `DELETE /api/menu-items?id={id}` - Delete menu item
- `PATCH /api/menu-items?id={id}` - Toggle availability

Example request to create a menu item:

```http
POST /api/menu-items
Content-Type: application/json
```

```json
{
  "name": "Masala Dosa",
  "description": "Crispy dosa with potato filling",
  "category_id": 1,
  "price": 120,
  "is_available": true
}
```

Example response:

```json
{
  "id": 1,
  "name": "Masala Dosa",
  "description": "Crispy dosa with potato filling",
  "category_id": 1,
  "category_name": "",
  "price": 120,
  "is_available": true
}
```

Example error response:

```json
{
  "error": "Category name is required"
}
```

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

## Technical Decisions

- React state is used to manage the active page, forms, search, and filters without adding a routing library, keeping the assessment module simple.
- Frontend UI is split into separate components for Sidebar, Dashboard, forms, category management, menu list, and search/filter. API calls and shared state remain in `App.jsx`.
- Search & Filter is kept as a view-only page. Edit, delete, and availability actions are available only in Menu Items, which is the management page for the restaurant team.
- Filters are cleared when leaving the Search & Filter page, so Menu Items and Dashboard always show the complete data.
- PostgreSQL foreign key uses `ON DELETE RESTRICT`, so a category containing menu items cannot be deleted accidentally.
- Price is stored as `NUMERIC(10, 2)` with a check constraint to prevent negative prices.
- Database password is read from the `DB_PASSWORD` environment variable instead of being written in source code.
- All database queries use parameterized placeholders to prevent SQL injection.
- CORS is restricted to the local frontend origin `http://localhost:5173`.

## Known Limitations

- Authentication and role-based access are not included, as they were not part of the assessment requirements.
- Frontend components are separated by feature, while API calls and shared state remain in `App.jsx`.
- Database host, port, user, and database name are configured for local development. Only the password is taken from an environment variable.
- Image upload for menu items is not included.

## Author

Rishika Vangala  
Full Stack Development Intern Assessment - Kharchify