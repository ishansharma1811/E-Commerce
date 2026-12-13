# ShopEasy: MERN e-commerce app

Product search and category filter, cart, cash-on-delivery orders, JWT login, and an admin dashboard for products and order status.

## Run locally
Needs Node.js 20+ and MongoDB (local or Atlas). Copy each `.env.example` to `.env` and edit it.

    cd server && npm install && npm run seed && npm run dev
    cd client && npm install && npm run dev      # second terminal

## API (prefix /api)
| Method | Route | Access |
|---|---|---|
| POST | /register, /login | Public |
| GET | /products | Public |
| POST, PUT, DELETE | /products, /products/:id | Admin |
| POST, GET | /orders | Logged in |
| PATCH | /orders/:id | Admin |

## Possible improvements
Online payments, pagination, database transactions for orders, automated tests.
