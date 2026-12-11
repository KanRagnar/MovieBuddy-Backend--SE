# MovieBuddy Backend API

<<<<<<< HEAD
RESTful API for the **MovieBuddy** application built with Node.js, Express (ES6 Modules), and Mongoose (with automatic in-memory mock data fallback).

## Features
- **Titles / Movies**: Browse, search by keyword, filter by category/genre, view details, and manage user favorites.
- **Reviews**: Create, read, update, and delete movie/series reviews with ratings (1-10) and comments (max 80 chars).
- **Users**: Full CRUD for user profiles, login/logout, password & email updates, swiping/matching support, and visibility toggle.
- **Texts / Chat**: Send, read, and delete chat messages between matched users.
- **Dual Mode**: Connects to MongoDB if `MONGODB_URI` is configured in `.env`, otherwise seamlessly falls back to pre-populated mock data.

## Setup & Run
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Start the server:
   ```bash
   npm start
   ```
The API will be available at `http://localhost:3000` (and mounted under `/api` as well as root `/` for full Swagger compatibility).
=======
A REST API for MovieBuddy, a movie and social discovery application. It is built with Node.js, Express, and Mongoose, and supports movie browsing, reviews, user profiles, favorites, matching, and chat.

## Features

- Browse titles, filter by genre, and search titles by keyword.
- Create and manage reviews with ratings from 1 to 10.
- Register, sign in, and manage user profiles.
- Add titles to and remove titles from your favorites.
- Swipe on profiles and match with other users.
- Exchange messages between matched users.
- Use MongoDB for persistent storage or in-memory mock data for local development.
- Check API health and readiness.

## Requirements

- Node.js 20 or later
- npm
- MongoDB for persistent storage (optional for local development)

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file from the example:

   ```bash
   cp .env.example .env
   ```

   In PowerShell, use:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Configure the environment variables in `.env`. For local development, the defaults run the API with mock data. To use MongoDB, set `MONGODB_URI` to your connection string.

4. Start the development server:

   ```bash
   npm run dev
   ```

   Or start it normally:

   ```bash
   npm start
   ```

The API defaults to `http://localhost:3000`. Routes are available both directly and under the `/api` prefix. For example, both `/title` and `/api/title` are supported.

## Environment variables

| Variable | Description | Default |
| --- | --- | --- |
| `PORT` | Port the server listens on. Must be an integer from 1 to 65535. | `3000` |
| `MONGODB_URI` | MongoDB connection string. Leave empty to use mock data in development. | Empty |
| `NODE_ENV` | Set to `production` to require MongoDB at startup. | `development` |
| `CORS_ORIGINS` | Comma-separated list of browser origins allowed to call the API. | `http://localhost:3000` |
| `MONGODB_CONNECT_TIMEOUT_MS` | MongoDB connection timeout in milliseconds. | `5000` |

In production, configure `MONGODB_URI` and explicitly set `CORS_ORIGINS` to the origins that should be allowed. Mock data is in memory and is not persistent.

## Authentication

Register with `POST /user`, then sign in with `POST /user/login`. The login response includes a bearer token. Include it when calling protected endpoints:

```http
Authorization: Bearer YOUR_TOKEN
```

Sessions expire after eight hours. Sign out with `POST /user/logout` to revoke the current session. Do not send passwords in URL query parameters. The `x-user-id` header is not an authentication method.

New passwords must be between 8 and 128 characters. Users can update only their own profile and account information. Review changes are limited to the review author, and chat messages are limited to their sender or recipient. Messages can only be sent between matched users.

## API overview

All request bodies should be JSON. Routes marked **Yes** require a valid bearer token.

### Health

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | No | Check whether the API process is running. |
| `GET` | `/ready` | No | Check whether the API is ready and report its storage mode. |

### Titles and favorites

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/title` | No | List titles. Optionally filter with `?genre=Sci-Fi`. |
| `GET` | `/title/search?query=...` | No | Search title names and descriptions. Optionally include `genre`. |
| `GET` | `/title/:titleId` | No | Get a title by numeric ID. |
| `POST` | `/title/:titleId/AddToFavorites` | Yes | Add a title to the signed-in user's favorites. |
| `DELETE` | `/title/:titleId/AddToFavorites` | Yes | Remove a title from the signed-in user's favorites. |

Example title search:

```http
GET /title/search?query=space&genre=Sci-Fi
```

### Reviews

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/review` | No | List all reviews. Optionally filter with `?titleId=1`. |
| `GET` | `/review/:reviewId` | No | Get a review by numeric ID. |
| `POST` | `/title/:titleId/Review` | Yes | Submit a review for a title. |
| `PUT` | `/review/:reviewId` | Yes | Update your review. |
| `DELETE` | `/review/:reviewId` | Yes | Delete your review. |

Review comments must be non-empty and no longer than 80 characters. Ratings must be integers from 1 to 10.

Example review request:

```json
{
  "comment": "A great movie with a memorable story.",
  "rate": 9
}
```

### Users and accounts

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/user` | No | Register an account. |
| `POST` | `/user/login` | No | Sign in and create a session. |
| `POST` | `/user/logout` | Yes | Revoke the current session. |
| `GET` | `/user` | Yes | List visible users. |
| `GET` | `/user/:userId` | Yes | Get a user by numeric ID. |
| `PUT` | `/user/:userId` | Yes | Update your own profile. |
| `DELETE` | `/user/:userId` | Yes | Delete your own account. |
| `PUT` | `/user/:userId/password` | Yes | Change your password. |
| `PUT` | `/user/:userId/email` | Yes | Change your email address. |
| `POST` | `/user/:userId/swipe` | Yes | Record a swipe on another profile. |

Registration requires a `userId` of 3–32 characters, a name, an age of at least 18, and a password of 8–128 characters.

Example registration request:

```json
{
  "userId": "movie_fan",
  "name": "Alex",
  "age": 25,
  "password": "choose-a-secure-password"
}
```

Example login request:

```json
{
  "username": "movie_fan",
  "password": "choose-a-secure-password"
}
```

### Messages

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/text` | Yes | Send a message. |
| `GET` | `/text/:textId` | Yes | Get a message by numeric ID. |
| `DELETE` | `/text/:textId` | Yes | Delete a message. |
| `GET` | `/user/:senderId/text` | Yes | List messages sent or received by the signed-in user. |
| `POST` | `/user/:senderId/text` | Yes | Send a message as the signed-in user. |

Message requests require a `receiver` user ID and a non-empty `script` of up to 2,000 characters. The sender and receiver must be matched users.

Example message request:

```json
{
  "receiver": "another_user",
  "script": "Would you like to watch a movie this weekend?"
}
```

## Response format

Successful responses use a consistent JSON envelope:

```json
{
  "success": true,
  "data": {},
  "error": null,
  "message": "Operation completed successfully"
}
```

Errors use the same structure with `success: false`, `data: null`, and an error description. Common status codes include `400` for invalid requests, `401` for missing or invalid authentication, `403` for forbidden actions, `404` for missing resources, and `500` for server errors.

## Development checks

Run the linter and test suite:

```bash
npm run check
```

Or run them separately:

```bash
npm run lint
npm test
```
>>>>>>> main
