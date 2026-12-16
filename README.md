# Recoverly — Lost & Found – Smart Item Recovery Platform

A full-stack MERN (MongoDB, Express.js, React + Vite, Node.js) web application designed for fast, privacy-first recovery of lost and found belongings.

## Key Features

- **JWT Authentication & Security**: Register, login, protected routes, `bcryptjs` password hashing, Helmet headers, rate limiting, and role-based Admin moderation.
- **Lost & Found Reporting**: Rich listing creation with category, location, date, image upload (Cloudinary with automatic local `/uploads` fallback), tags, reward/verification hint, and anonymous posting option.
- **Search, Filtering & Pagination**: Keyword search across titles/descriptions/tags, category & location filters, date range filter, Lost/Found toggle, sorting, and server-side pagination.
- **Smart Matching Engine**: Automatically scores opposite-type open listings (`lost` <-> `found`) based on category similarity (30 pts), tokenized keyword overlap (35 pts), location proximity (25 pts), and date proximity (10 pts).
- **Privacy-First Contact System**: In-app messaging inbox & sent threads (with optional anonymous sender mode and optional SMTP email notifications) plus controlled direct email/phone visibility.
- **User Dashboard & Admin Panel**: Manage your listings, toggle Open/Resolved status, edit/delete posts, inspect smart match leads, save bookmarks, and moderate content as an admin.
- **Modern SaaS UI**: Responsive Tailwind CSS design, dark mode toggle, loading skeletons, and toast notifications.

---

## Project Structure

```text
lost-and-found/
├── backend/
│   ├── config/          # env.js, db.js, cloudinary.js
│   ├── controllers/     # authController, itemController, messageController, adminController
│   ├── middleware/      # authMiddleware, errorMiddleware, uploadMiddleware, validateMiddleware
│   ├── models/          # User.js, Item.js, Message.js
│   ├── routes/          # authRoutes, itemRoutes, messageRoutes, adminRoutes
│   ├── tests/           # api.test.js, matchEngine.test.js
│   ├── utils/           # matchEngine.js, generateToken.js, seed.js
│   ├── app.js
│   ├── server.js
│   ├── render.yaml
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/  # Navbar, ItemCard, SearchFilterBar, MatchSuggestions, ContactModal, etc.
    │   ├── hooks/       # useAuth, useTheme, useToast, useDebounce
    │   ├── pages/       # HomePage, LostItemsPage, FoundItemsPage, PostItemPage, DashboardPage, ItemDetailsPage, AdminPage, LoginPage, RegisterPage
    │   ├── services/    # api, authService, itemService, messageService, adminService
    │   ├── utils/       # constants.js
    │   ├── App.jsx
    │   └── main.jsx
    ├── vercel.json
    └── .env.example
```

---

## Local Setup Instructions

### Prerequisites

- **Node.js** v18+ and **npm**
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a free **MongoDB Atlas** cluster URI

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` with your `MONGODB_URI` and a strong `JWT_SECRET`. (Cloudinary and SMTP settings are optional; without Cloudinary keys, uploaded images are saved to `backend/uploads/`.)

Optional — seed sample users, lost/found items, and a sample message:

```bash
npm run seed
```

Start the backend server in development mode:

```bash
npm run dev
```

The API will run at `http://localhost:5000` (health check: `GET /api/health`).

### 2. Frontend Setup

Open a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The React app will run at `http://localhost:5173` and proxy `/api` and `/uploads` requests to `http://localhost:5000`.

### 3. Running Automated Backend Tests

Tests use `node --test`, `supertest`, and `mongodb-memory-server` (no external MongoDB instance required):

```bash
cd backend
npm test
```

---

## API Overview

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API health status |
| `POST` | `/api/auth/register` | Public | Create user account & return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user & return JWT |
| `GET` | `/api/auth/me` | Protected | Get authenticated user profile |
| `GET` / `POST` | `/api/auth/bookmarks` / `/:itemId` | Protected | List or toggle bookmarked items |
| `GET` | `/api/items` | Public | Search, filter, sort, and paginate listings |
| `GET` | `/api/items/stats` | Public | Platform lost/found/resolved counts |
| `GET` | `/api/items/:id` | Public | Get listing details |
| `GET` | `/api/items/:id/matches` | Public | Smart match suggestions for an item |
| `GET` | `/api/items/my` | Protected | Current user's posted listings |
| `GET` | `/api/items/my-matches` | Protected | Smart match groups across user's open items |
| `POST` | `/api/items` | Protected | Create a lost/found listing (`multipart/form-data`) |
| `PUT` | `/api/items/:id` | Owner/Admin | Update listing or mark resolved |
| `DELETE` | `/api/items/:id` | Owner/Admin | Delete listing and associated messages |
| `GET` / `POST` | `/api/messages` | Protected | List inbox/sent or send in-app inquiry |
| `PATCH` | `/api/messages/:id/read` | Recipient | Mark message as read |
| `GET` | `/api/admin/overview` | Admin | Platform metrics & recent items |
| `GET` / `PATCH` | `/api/admin/users` / `/:id/role` | Admin | View users & manage roles |

---

## Deployment Guide

### 1. Database (MongoDB Atlas)
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Allow network access (`0.0.0.0/0` for Render/Railway) and create a database user.
3. Copy the connection string for `MONGODB_URI`.

### 2. Backend → Render (or Railway)
- **Render**:
  1. Push this repository to GitHub.
  2. In Render, choose **New + → Web Service** (or Blueprint using `backend/render.yaml`).
  3. Set **Root Directory** to `backend`, **Build Command** to `npm install`, and **Start Command** to `npm start`.
  4. Configure environment variables:
     - `NODE_ENV=production`
     - `MONGODB_URI=<your-atlas-uri>`
     - `JWT_SECRET=<64-char-random-secret>`
     - `CLIENT_URL=https://your-frontend.vercel.app`
     - Optional: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (recommended in production since Render/Railway disks are ephemeral).
- **Railway**:
  1. Create a new project from your GitHub repo and set the service root directory to `backend`.
  2. Add the same environment variables; Railway runs `npm start` automatically.

### 3. Frontend → Vercel
1. Import the GitHub repository into [Vercel](https://vercel.com/).
2. Set **Root Directory** to `frontend` and **Framework Preset** to **Vite**.
3. Add environment variable:
   - `VITE_API_URL=https://your-backend-service.onrender.com/api`
4. Deploy. `frontend/vercel.json` handles React Router client-side fallback rewrites automatically.
5. Update `CLIENT_URL` on your backend host to match your final Vercel URL so CORS allows production requests.
