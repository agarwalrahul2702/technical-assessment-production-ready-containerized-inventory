# Inventory & Order Management System

Full-stack inventory and order management system built for the technical assessment requirements only.

## Stack

- Frontend: React with Vite
- Backend: Python FastAPI
- Database: PostgreSQL
- Containers: Docker and Docker Compose
- Free deployment target: Vercel frontend, Render backend, Neon PostgreSQL

## System Design

```text
React frontend
  -> FastAPI REST API
    -> SQLAlchemy services
      -> PostgreSQL database
```

The backend keeps API routers thin and places business rules in service classes:

- `ProductService`: product CRUD and unique SKU handling
- `CustomerService`: customer CRUD and unique email handling
- `OrderService`: order creation, total calculation, inventory checks, and stock updates

This keeps each class focused on one responsibility and avoids mixing database/business logic into the route handlers.

## Database Tables

- `products`: product name, SKU/code, price, quantity in stock
- `customers`: full name, email address, phone number
- `orders`: customer reference and total amount
- `order_items`: product references, ordered quantity, unit price, line total

## Required API Endpoints

```text
POST   /products
GET    /products
GET    /products/{id}
PUT    /products/{id}
DELETE /products/{id}

POST   /customers
GET    /customers
GET    /customers/{id}
DELETE /customers/{id}

POST   /orders
GET    /orders
GET    /orders/{id}
DELETE /orders/{id}
```

FastAPI also exposes generated API documentation at `/docs`.

## Business Rules

- Product SKU/code is unique.
- Customer email is unique.
- Product quantity cannot be negative.
- Orders are rejected when inventory is insufficient.
- Creating an order automatically reduces available stock.
- Order total is calculated by the backend.
- Request data is validated before processing.
- API errors use appropriate HTTP status codes.

## Local Docker Run

Create local environment values:

```bash
cp .env.example .env
```

Start the full stack:

```bash
docker compose up --build
```

Local URLs:

```text
Frontend: http://localhost:5173
Backend API docs: http://localhost:8000/docs
PostgreSQL: localhost:5432
```

## Backend Tests

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
pytest
```

## Frontend Build Check

```bash
cd frontend
npm install
npm run build
```

## Dry-Run Cases

Use these cases to verify the assessment behavior:

1. Create a product with valid name, SKU, price, and stock.
2. Try creating another product with the same SKU and confirm `409 Conflict`.
3. Try creating a product with negative stock and confirm validation fails.
4. Create a customer with valid name, email, and phone.
5. Try creating another customer with the same email and confirm `409 Conflict`.
6. Create an order with available inventory and confirm stock decreases.
7. Confirm the order total is calculated by the backend.
8. Try creating an order with quantity greater than stock and confirm `409 Conflict`.
9. Delete an order and confirm stock is restored.
10. View dashboard totals and low-stock products.

## Free Deployment Plan

Use only free services for a 1-2 week demo:

1. Push this repository to GitHub.
2. Create a free Neon PostgreSQL database.
3. Build and push the backend image to a public Docker Hub repository.
4. Deploy the backend on Render Free Web Service.
5. Add backend environment variables on Render:
   - `DATABASE_URL`
   - `BACKEND_CORS_ORIGINS`
6. Deploy the frontend on Vercel Hobby.
7. Add frontend environment variable on Vercel:
   - `VITE_API_BASE_URL`

Render free services may sleep after inactivity, so the first request can be slow. That is acceptable for a free assessment demo.

## Submission Items

```text
GitHub repository link
Docker Hub backend image link
Live frontend URL
Live backend API URL
```

