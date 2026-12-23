# PocketPath

PocketPath is a personal finance tracker built with React, Express, Node.js, and MongoDB. It supports account registration and login, a financial dashboard, income and expense transactions, personal categories, and combined history filters.

## Requirements

- Node.js 20 or newer
- MongoDB running locally, or a MongoDB connection URI

## Start the API

```powershell
cd server
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

The local `server/.env` file is excluded from version control. It contains a generated JWT signing secret and defaults to local MongoDB. If using MongoDB Atlas, set `MONGODB_URI` in this file to a newly generated connection string. For a fresh setup, generate a JWT secret locally with:

```powershell
node -p "require('node:crypto').randomBytes(32).toString('hex')"
```

Put the generated value in `JWT_SECRET` in `server/.env`, then run:

```powershell
npm install
npm run dev
```

The API listens on `http://localhost:5000`. It creates the six default categories automatically when it connects to MongoDB.

## Start the web app

In another terminal:

```powershell
cd client
npm run dev
```

Open the Vite URL printed in the terminal. The development server proxies `/api` requests to the API on port 5000. For a deployed frontend, set `VITE_API_URL` to the API origin and configure `CLIENT_ORIGIN` on the API.

## API

- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`
- `GET /api/dashboard`
- `GET|POST /api/transactions`, `PATCH|DELETE /api/transactions/:id`
- `GET|POST /api/categories`

All endpoints other than registration and login require a bearer token. Passwords are stored as bcrypt hashes; private transaction and custom category queries are scoped to the authenticated user.
