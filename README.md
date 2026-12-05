# Home Food Ordering Platform (MERN)

React (Vite) + Node.js/Express + MongoDB Atlas. Dish photos are stored locally in `server/uploads`.

## Features
- Register / Login (JWT), customer and admin roles
- Menu with search + category filter, cart (saved in browser)
- Checkout with delivery details (name, phone, address, landmark, pincode, note), Cash on Delivery
- My Orders with live status
- Admin panel: add / hide / delete dishes (with image upload), view all orders, change order status

## Setup (VS Code, 2 terminals)

### 1. Add your 13 photos
Copy them into `server/uploads/` and rename as `dish1.jpg`, `dish2.jpg` ... `dish13.jpg`
(order = the order of dishes in `server/seed.js`; edit names/prices there to match your photos).

### 2. MongoDB Atlas
Create a free cluster, make a database user, allow your IP (Network Access), copy the connection string
and paste it into `server/.env` as MONGO_URI (add `/homefood` before the `?`).

### 3. Backend (Terminal 1)
    cd server
    npm install
    npm run seed      # adds 13 dishes + admin user
    npm run dev       # http://localhost:5000

### 4. Frontend (Terminal 2)
    cd client
    npm install
    npm run dev       # http://localhost:5173

## Logins
- Admin: admin@homefood.com / admin123
- Customer: use the Register page

## Notes
- Photos must be .jpg for the seed to match. For .png/.jpeg, change the extension in `seed.js` (`dish${i + 1}.jpg`).
- If the backend port/URL changes, edit `BASE` in `client/src/api.js`.
