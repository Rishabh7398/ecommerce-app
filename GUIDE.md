# ShopEasy — Full-Stack E-Commerce App: Complete Build & Deploy Guide

This project is a working MERN-stack (MongoDB, Express, React, Node.js) e-commerce
application with authentication, product catalog with search/filters, cart, checkout
with COD/UPI, order tracking, and returns.

```
ecommerce-app/
├── backend/     ← Node.js + Express + MongoDB API
└── frontend/    ← React (Vite) client
```

Follow the steps in order. Every command is meant to be copy-pasted exactly as written.

---

## Step 1 — Environment Setup

### 1.1 Install prerequisites

You need three things installed on your computer:

1. **Node.js** (v18 or later) — [nodejs.org](https://nodejs.org) → download the LTS version → run the installer with default options.
   Verify it worked by opening a terminal and running:
   ```bash
   node -v
   npm -v
   ```
2. **VS Code** — [code.visualstudio.com](https://code.visualstudio.com) → download → install.
3. **Git** (optional but recommended) — [git-scm.com](https://git-scm.com).

### 1.2 Open the project in VS Code

- Open VS Code.
- Go to **File → Open Folder...**
- Select the `ecommerce-app` folder (the one containing `backend/` and `frontend/`).
- Open a terminal inside VS Code: **Terminal → New Terminal** (or `` Ctrl+` ``). You'll run all commands below from here.

The folder structure is already created for you:

```
ecommerce-app/
├── backend/
│   ├── config/db.js
│   ├── controllers/        (business logic for each feature)
│   ├── middleware/         (auth check, error handler)
│   ├── models/             (MongoDB schemas: User, Product, Cart, Order, Review)
│   ├── routes/             (API endpoint definitions)
│   ├── seed/seedProducts.js
│   ├── utils/generateToken.js
│   ├── server.js           (app entry point)
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/axios.js
    │   ├── context/        (AuthContext, CartContext)
    │   ├── components/     (Navbar, ProductCard, ProtectedRoute)
    │   ├── pages/           (Home, ProductDetail, Login, Signup, Cart, Checkout, Orders, OrderDetail)
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── package.json
    └── .env.example
```

---

## Step 2 — Database Setup (MongoDB Atlas — free, cloud-hosted)

You can use a local MongoDB install, but Atlas is easier for beginners and works
immediately when you deploy the app live. Click-by-click steps:

1. Go to **https://www.mongodb.com/cloud/atlas/register** and create a free account (email or Google sign-in).
2. On the "Deploy your cluster" screen, choose the **M0 Free** tier.
   - Pick any cloud provider (AWS is fine) and a region close to you.
   - Click **Create Deployment**.
3. **Create a database user** (a pop-up appears automatically):
   - Username: e.g. `ecommerce_user`
   - Password: click "Autogenerate Secure Password" and **copy it somewhere safe** — you'll need it in a moment.
   - Click **Create Database User**.
4. **Allow network access**:
   - Still in the setup wizard (or go to **Network Access** in the left sidebar) → **Add IP Address**.
   - For learning/development, click **Allow Access from Anywhere** (`0.0.0.0/0`). This is fine for a demo project; for a real production app you'd restrict this later.
   - Click **Confirm**.
5. **Get your connection string**:
   - Go to **Database** in the left sidebar → click **Connect** on your cluster.
   - Choose **Drivers**.
   - Copy the connection string. It looks like:
     ```
     mongodb+srv://ecommerce_user:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
     ```
   - Replace `<password>` with the password you saved in step 3.
   - Add a database name right after `.net/` — e.g. `.net/ecommerce?retryWrites=true...` so it becomes:
     ```
     mongodb+srv://ecommerce_user:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/ecommerce?retryWrites=true&w=majority
     ```
   - This full string is your `MONGO_URI`. You'll paste it into `.env` in Step 3.

*(Alternative: local MongoDB — install MongoDB Community Server from mongodb.com,
run it, and use `MONGO_URI=mongodb://localhost:27017/ecommerce` instead. Atlas is
recommended since it also works once your backend is deployed online.)*

---

## Step 3 — Backend Development

### 3.1 Install dependencies

In the VS Code terminal:

```bash
cd backend
npm install
```

This reads `package.json` and installs Express, Mongoose, bcryptjs, jsonwebtoken, cors, dotenv, morgan, and nodemon.

### 3.2 Configure environment variables

```bash
cp .env.example .env
```

Open the new `.env` file and fill in:

```
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://ecommerce_user:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/ecommerce?retryWrites=true&w=majority
JWT_SECRET=any_long_random_string_at_least_32_characters
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

For `JWT_SECRET`, generate a random string, e.g. run this in your terminal:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
Paste the output as `JWT_SECRET`.

### 3.3 What's already built (schemas & endpoints)

**MongoDB Schemas (in `models/`):**

| File | Purpose |
|---|---|
| `User.js` | name, email, hashed password, role, saved addresses, search history |
| `Product.js` | name, description, brand, category, price, MRP, stock, images, rating |
| `Review.js` | product ref, user ref, rating (1–5), comment |
| `Cart.js` | one per user, list of `{product, quantity, priceAtAdd}` |
| `Order.js` | items snapshot, shipping address, payment method/status, order status, estimated delivery date, return window logic |

**API Endpoints (in `routes/`):**

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/signup` | — | Create account |
| POST | `/api/auth/login` | — | Log in, get JWT |
| GET | `/api/auth/me` | ✅ | Current user profile |
| PUT | `/api/auth/address` | ✅ | Add a shipping address |
| GET | `/api/products` | — | List products (search/filter/sort/paginate) |
| GET | `/api/products/categories` | — | Distinct category list |
| GET | `/api/products/:id` | — | Single product |
| POST/PUT/DELETE | `/api/products/:id` | admin | Manage catalog |
| GET | `/api/reviews/:productId` | — | List reviews |
| POST | `/api/reviews/:productId` | ✅ | Add a review |
| GET | `/api/cart` | ✅ | View cart |
| POST | `/api/cart` | ✅ | Add item |
| PUT | `/api/cart/:productId` | ✅ | Update quantity |
| DELETE | `/api/cart/:productId` | ✅ | Remove item |
| POST | `/api/orders` | ✅ | Place order (COD/UPI) |
| GET | `/api/orders/mine` | ✅ | Order history |
| GET | `/api/orders/:id` | ✅ | Order details + tracking |
| PUT | `/api/orders/:id/cancel` | ✅ | Cancel (before shipped) |
| PUT | `/api/orders/:id/return` | ✅ | Request return (within return window) |
| PUT | `/api/orders/:id/status` | admin | Advance shipping status |

Authentication uses **JWT**: on login/signup the server returns a token; the
frontend stores it in `localStorage` and sends it as `Authorization: Bearer <token>`
on every request (see `frontend/src/api/axios.js`).

### 3.4 Seed the database with demo products

```bash
npm run seed
```
You should see `Seeded 8 products` — this populates your Atlas database so the
storefront isn't empty.

### 3.5 Run the backend

```bash
npm run dev
```
You should see:
```
MongoDB connected: cluster0-xxxxx.mongodb.net
Server running on port 5000
```
Test it's alive by visiting **http://localhost:5000/api/health** in your browser — it should return `{"status":"ok"}`.

Keep this terminal running. Open a **second terminal** for the frontend.

> **Note on real payments:** `paymentMethod: "UPI"` in this project is a **mock** —
> it instantly marks the order as paid so you can see the full flow end-to-end.
> For a real production app, integrate a licensed payment gateway/PSP such as
> Razorpay, Cashfree, or PayU, which handles real UPI collection and gives you a
> webhook to confirm payment server-side before marking an order paid. Swap the
> mock block in `backend/controllers/orderController.js` (`placeOrder`) for a call
> to that gateway's API.

---

## Step 4 — Frontend Development

### 4.1 Install dependencies

Open a **new terminal** (keep the backend running in the first one):

```bash
cd frontend
npm install
```

### 4.2 Configure environment variables

```bash
cp .env.example .env
```
The default is already correct for local development:
```
VITE_API_URL=http://localhost:5000/api
```

### 4.3 What's already built (pages & flow)

| Page | Route | What it does |
|---|---|---|
| `Home.jsx` | `/` | Product grid, category filters, sort, pagination, search results |
| `ProductDetail.jsx` | `/product/:id` | Images, price, description, ratings, reviews, add to cart / buy now |
| `Login.jsx` / `Signup.jsx` | `/login`, `/signup` | Auth forms |
| `Cart.jsx` | `/cart` | View/update/remove items, order summary |
| `Checkout.jsx` | `/checkout` | Shipping address form, COD/UPI selection, place order |
| `Orders.jsx` | `/orders` | Full order history |
| `OrderDetail.jsx` | `/orders/:id` | Status tracker, estimated delivery, cancel, return |

State is managed with two React Context providers (`AuthContext`, `CartContext`)
so login state and cart contents are available anywhere in the app without prop drilling.

### 4.4 Run the frontend

```bash
npm run dev
```
Open **http://localhost:5173** in your browser. You should see the ShopEasy storefront
with the 8 seeded products.

### 4.5 Try the full flow

1. Click **Sign Up**, create an account.
2. Browse products, use the search bar and category filters.
3. Open a product, add a review, add it to your cart.
4. Go to **Cart** → **Proceed to Checkout**.
5. Fill in a shipping address, choose **Cash on Delivery** or **UPI**, place the order.
6. Go to **My Orders** to see the order, its tracker, estimated delivery date, and (once you mark it "delivered" via the admin endpoint below) the return option.

### 4.6 Making yourself an admin (to manage products/orders)

The seed script and signup form create regular `customer` accounts. To test admin
actions (add products, advance order status), open MongoDB Atlas → **Browse Collections**
→ `ecommerce.users` → find your user document → edit it → change `"role": "customer"`
to `"role": "admin"`, then log in again on the frontend. You can now call the
admin-only endpoints (e.g. with Postman/Thunder Client) such as
`PUT /api/orders/:id/status` with body `{"status": "delivered"}`.

---

## Step 5 — Deployment (Making It Live)

We'll deploy the backend to **Render** (free tier) and the frontend to **Vercel** (free tier). Your MongoDB Atlas database is already cloud-hosted from Step 2.

### 5.1 Push your code to GitHub

```bash
cd ecommerce-app
git init
git add .
git commit -m "Initial commit: ShopEasy e-commerce app"
```
Create a new empty repository on **github.com** (no README/gitignore), then:
```bash
git remote add origin https://github.com/YOUR_USERNAME/ecommerce-app.git
git branch -M main
git push -u origin main
```

### 5.2 Deploy the backend to Render

1. Go to **https://render.com** → sign up (GitHub sign-in is easiest).
2. Click **New +** → **Web Service**.
3. Connect your GitHub account and select the `ecommerce-app` repository.
4. Configure:
   - **Root Directory**: `backend`
   - **Name**: `ecommerce-backend` (or anything)
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: Free
5. Under **Environment Variables**, add each one from your `.env` file:
   - `MONGO_URI` → your Atlas connection string
   - `JWT_SECRET` → your random secret
   - `JWT_EXPIRES_IN` → `7d`
   - `CLIENT_URL` → you'll fill this in after Step 5.3 (your Vercel URL)
   - `NODE_ENV` → `production`
6. Click **Create Web Service**. Render will build and deploy it.
7. Once live, note your backend URL, e.g. `https://ecommerce-backend.onrender.com`.
   Test it: visit `https://ecommerce-backend.onrender.com/api/health`.

> Render's free tier "sleeps" after inactivity — the first request after idling can take ~30–60 seconds to wake up. This is normal for a free demo deployment.

### 5.3 Deploy the frontend to Vercel

1. Go to **https://vercel.com** → sign up with GitHub.
2. Click **Add New...** → **Project** → import your `ecommerce-app` repository.
3. Configure:
   - **Root Directory**: `frontend`
   - **Framework Preset**: Vite (auto-detected)
   - **Build Command**: `npm run build` (default)
   - **Output Directory**: `dist` (default)
4. Under **Environment Variables**, add:
   - `VITE_API_URL` → `https://ecommerce-backend.onrender.com/api` (your Render URL + `/api`)
5. Click **Deploy**. Vercel gives you a live URL like `https://ecommerce-app.vercel.app`.

### 5.4 Connect the two

Go back to **Render** → your backend service → **Environment** → update `CLIENT_URL`
to your Vercel URL (e.g. `https://ecommerce-app.vercel.app`) → save (Render redeploys
automatically). This lets the backend's CORS settings accept requests from your live frontend.

### 5.5 Seed production data (optional)

From your local machine, temporarily point at production:
```bash
cd backend
MONGO_URI="your_atlas_uri" node seed/seedProducts.js
```
(Or just reuse the same Atlas database you already seeded in Step 3.4 — since Atlas is cloud-hosted, your local dev and deployed app can share the same database.)

**You're live!** Visit your Vercel URL — anyone can now sign up, browse, and order.

---

## Troubleshooting

- **"MongoDB connection error"** → double-check `MONGO_URI` (password correctly substituted, no `<` `>` characters left in) and that Network Access in Atlas allows your IP (or `0.0.0.0/0`).
- **CORS errors in the browser console** → make sure `CLIENT_URL` in the backend's `.env` (or Render env vars) exactly matches the frontend's URL, including `https://` and no trailing slash.
- **Frontend shows "Network Error" / can't reach API** → check `VITE_API_URL` matches your backend's live URL + `/api`, and that the backend is actually running (visit `/api/health`).
- **401 errors after login** → the JWT may have expired or `JWT_SECRET` changed; log out and log back in.
- **Render free instance is slow to respond the first time** → this is normal cold-start behavior on the free tier; subsequent requests are fast.

## Where to go from here

This is a solid, working foundation. Natural next steps if you want to keep building:
- A real payment gateway integration (Razorpay/Cashfree) instead of the mock UPI flow.
- Image uploads (e.g. Cloudinary) instead of hotlinked image URLs.
- An admin dashboard UI (currently admin actions are API-only).
- Wishlist, coupons/discount codes, and email notifications (order confirmation, shipping updates).
