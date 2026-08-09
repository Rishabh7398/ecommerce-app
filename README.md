# ShopEasy — Full-Stack E-Commerce App

A working MERN-stack (MongoDB, Express, React, Node.js) online store: authentication,
product catalog with search/filters, cart, checkout (COD/UPI), order tracking, and returns.

**👉 See [GUIDE.md](./GUIDE.md) for the complete step-by-step setup, database, and deployment instructions.**

## Quick start (local development)

```bash
# Backend
cd backend
npm install
cp .env.example .env   # then fill in MONGO_URI and JWT_SECRET
npm run seed            # populate demo products
npm run dev              # http://localhost:5000

# Frontend (in a second terminal)
cd frontend
npm install
cp .env.example .env
npm run dev              # http://localhost:5173
```

## Stack

- **Frontend**: React 18 + Vite + React Router
- **Backend**: Node.js + Express
- **Database**: MongoDB (via Mongoose) — MongoDB Atlas recommended
- **Auth**: JWT (JSON Web Tokens) + bcrypt password hashing

## Project structure

```
ecommerce-app/
├── backend/    Express API — models, controllers, routes, middleware
├── frontend/   React app — pages, components, context, API client
└── GUIDE.md    Full beginner-friendly walkthrough
```
