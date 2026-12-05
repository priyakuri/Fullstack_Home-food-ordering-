# 🍛 Home Food Ordering Platform (MERN)

Customers order fresh home-cooked food; the cook manages dishes and orders from an admin panel.

**Stack:** React (Vite) · Node.js + Express · MongoDB Atlas · JWT login

## Features
- Register / login (JWT), customer and admin roles
- Menu with photos, search and category filter, cart saved in the browser
- Checkout with delivery details, delivery fee (free above a set amount)
- Payment: Cash on Delivery or UPI (cook confirms payment)
- My Orders with order and payment status
- Admin: add / edit / hide / delete dishes with photo upload, manage orders and payments

## How it is hosted (all free)
| Part | Where |
|---|---|
| Frontend | Vercel **and** GitHub Pages (same code) |
| Backend API | Render (`render.yaml` included) |
| Database | MongoDB Atlas |

Dish photos are in `client/public/dishes`, so they load on both sites. Photos uploaded from the Admin panel are stored in MongoDB.

## Run locally
1. `server/.env.example` → copy to `server/.env` and fill `MONGO_URI`, `JWT_SECRET`, `UPI_ID`
2. Backend: `cd server && npm install && npm run seed && npm run dev` (http://localhost:5000)
3. Frontend: `cd client && npm install && npm run dev` (http://localhost:5173)

Admin login: `admin@homefood.com` / `admin123` (change the password after deploying).

## Deploy
1. **Backend (Render):** New → Blueprint (or Web Service) → this repo. Root directory `server`, build `npm install`, start `npm start`. Set `MONGO_URI`, `JWT_SECRET`, `UPI_ID`. Atlas → Network Access → allow `0.0.0.0/0`. Open `<render-link>/api/dishes` to check.
2. **Vercel:** import the repo, Root Directory `client`, add env var `VITE_API_URL` = your Render link (no trailing `/`), redeploy.
3. **GitHub Pages:** Settings → Pages → Source: **GitHub Actions**. Settings → Secrets and variables → Actions → **Variables** → add `VITE_API_URL` = your Render link. Push to `main`.

`npm run seed` adds the dishes that are missing. `npm run seed:reset` deletes all dishes first.
