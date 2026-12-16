# MELORA — Complete Full-Stack MERN Marketplace

**Tagline:** *From Skills to Opportunities*  
**Full Title:** A Digital Marketplace for Emerging Entrepreneurs (College SRP)

## Alignment
- **SDG 8:** Decent Work and Economic Growth
- **SDG 9:** Industry, Innovation and Infrastructure

## Tech Stack
- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router DOM, Lucide React, Axios, Socket.IO Client
- **Backend:** Node.js, Express 5, Mongoose, bcryptjs, JSON Web Tokens (JWT), Socket.IO, CORS, dotenv
- **Database:** MongoDB (local MongoDB / MongoDB Compass or MongoDB Atlas)

## Running Locally

### 1. Start MongoDB
Ensure your local MongoDB service is running on `mongodb://127.0.0.1:27017` (you can inspect the `melora` database directly in **MongoDB Compass**).

### 2. Start the Backend Server (`server/`)
```bash
cd server
npm install
npm run dev
```
The backend connects to MongoDB, automatically seeds initial collections if empty, and listens on `http://localhost:5000`.

### 3. Start the Frontend (`c:\Projects\SRP`)
```bash
npm install
npm run dev
```
Open `http://localhost:5173/`.

## Seeded Demo Accounts (Password: `melora123`)
- **Buyer:** `buyer@melora.demo`
- **Seller:** `seller@melora.demo` (Clay & Copper Studio)
- **Admin:** `admin@melora.demo`

server->.env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/melora
JWT_SECRET=melora_local_dev_secret_change_for_production_2026
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173



.env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_APP_NAME=MELORA
