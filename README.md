# Kamel – VPS connection test

Simple **one-page** app to verify your **Hostinger VPS** setup: **React** frontend, **Node.js** backend, and a database with **2 tables**.

## Stack

| Layer    | Tech          |
|----------|----------------|
| Frontend | React (Vite)   |
| Backend  | Node.js (Express) |
| Database | PostgreSQL     |

> **PostgreSQL vs MySQL:** This project uses **PostgreSQL** (`pg`). It’s widely used, works well on Hostinger, and is easy to manage from hPanel. If you prefer **MySQL**, you can switch the backend to use `mysql2` and adjust the SQL in `backend/src/db/init.js` (e.g. `AUTO_INCREMENT`, `DATETIME`); the API and frontend stay the same.

## Database: 2 tables

1. **`users`** – id, name, email, created_at  
2. **`posts`** – id, title, content, user_id (FK to users), created_at  

The frontend shows backend health, database connection, and data from both tables.

---

## Quick start (local)

### 1. Database

- Create a PostgreSQL database (e.g. in Hostinger hPanel or locally).
- Copy `backend/.env.example` to `backend/.env` and set:

  `DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE_NAME`

### 2. Backend

```bash
cd backend
npm install
npm run init-db    # creates tables and seed data
npm run dev        # http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev        # http://localhost:3000 (proxies /api to backend)
```

Open **http://localhost:3000**. You should see:

- **Backend (Node.js)** – Connected  
- **Database (PostgreSQL)** – Connected  
- **Table 1: Users** – at least “Test User”  
- **Table 2: Posts** – at least “Welcome”  

---

## Deploy with Dokploy (Docker)

The repo includes a **Dockerfile** that builds the frontend and runs the backend (serving the app on one port).

1. In **Dokploy**, create or edit your application and set **Build Type** to **Dockerfile** (not Nixpacks).
2. Set **Dockerfile path** to `Dockerfile` (repo root).
3. Add environment variable in Dokploy:
   - `DATABASE_URL` = your PostgreSQL URL (use the **internal** Hostinger URL when the app runs on the same VPS, e.g. `postgresql://user:user@kamel-system-testdb-u3focl:5432/testdp`).
4. Deploy. The app listens on **port 5000**; ensure Dokploy maps it correctly.

After the first deploy, run the DB init once (e.g. via Dokploy shell or one-off container):  
`node src/db/init.js` (with the same `DATABASE_URL`).

---

## Deploy on Hostinger VPS (manual)

1. **Backend**
   - Upload the `backend` folder (or clone the repo).
   - On the VPS: `cd backend`, `npm install --production`, set `.env` with your real `DATABASE_URL` (and optionally `PORT`).
   - Run `npm run init-db` once.
   - Run the app with a process manager, e.g. `node src/index.js` or PM2:
     - `pm2 start src/index.js --name kamel-api`
   - Expose the backend port (e.g. 5000) or put it behind Nginx.

2. **Frontend**
   - Build: `cd frontend && npm install && npm run build`.
   - Serve the `frontend/dist` folder with Nginx (or any static server) so that:
     - `/api/*` is proxied to your Node backend (e.g. `http://127.0.0.1:5000`).
   - Set the backend URL if you use a different domain/port (e.g. via env in Vite and `import.meta.env.VITE_API_URL`).

3. **Database**
   - Use the PostgreSQL instance from Hostinger (or your VPS). Ensure the VPS can reach the DB host and that `DATABASE_URL` in `backend/.env` is correct.

When everything is wired correctly, the single page will show **Backend** and **Database** as connected and list **Users** and **Posts** from the two tables.
