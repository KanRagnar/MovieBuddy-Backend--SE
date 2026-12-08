# MovieBuddy Backend API

REST API for the **MovieBuddy** application built with Node.js, Express (ES modules), and Mongoose.

## Features
- **Titles / Movies**: Browse, search by keyword, filter by category/genre, view details, and manage user favorites.
- **Reviews**: Create, read, update, and delete movie/series reviews with ratings (1-10) and comments (max 80 chars).
- **Users**: Account creation, profile management, login/logout, swiping/matching, and visibility controls.
- **Texts / Chat**: Send, read, and delete chat messages between matched users.
- **Authentication**: Passwords are stored as scrypt hashes. Login creates a revocable bearer session that expires after eight hours.
- **Data modes**: Development can use in-memory mock data when MongoDB is not configured. Production requires MongoDB.

## Setup & Run
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env`, then set `MONGODB_URI` and `CORS_ORIGINS` for your environment:
   ```bash
   cp .env.example .env
   ```
3. Start the server:
   ```bash
   npm start
   ```
The API will be available at `http://localhost:3000` and is mounted both at `/` and `/api`.

## Authentication

Create an account with `POST /user`, then log in with `POST /user/login` and a JSON body containing `username` and `password`. Send the returned token on protected routes as `Authorization: Bearer <token>`. `POST /user/logout` revokes the current session. Login credentials must not be sent in URL query parameters. The `x-user-id` header is not an authentication mechanism.

User listing, profile changes, favorites, review mutations, and chat endpoints require authentication. Users can change only their own profile; reviews can be changed only by their author; chat messages are accessible only to their sender or recipient. New passwords must contain at least eight characters.

Legacy MongoDB records with plaintext `password` values are upgraded to scrypt hashes on successful login. Back up the database before deploying this schema change.

## Health and configuration

- `GET /health` reports process liveness.
- `GET /ready` reports whether the configured database is available.
- `PORT` must be an integer from 1 to 65535.
- `MONGODB_CONNECT_TIMEOUT_MS` controls MongoDB startup timeout (default: 5000).
- `CORS_ORIGINS` is a comma-separated allow-list of browser origins.

The project currently does not publish an OpenAPI/Swagger specification.

## Checks

```bash
npm run lint
npm test
```
