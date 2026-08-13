# MovieFlix

MovieFlix is a full-stack movie discovery app powered by TMDB. Browse popular and upcoming titles, search by name or genre, and save favorites and watchlists with a secure Express and MongoDB backend.

## Features

- Browse popular, top-rated, now-playing, and upcoming movies
- Search movies and filter them by genre
- View detailed movie information and trailers
- Save favorites and maintain a personal watchlist
- JWT authentication and user reviews
- Responsive MovieFlix branding, favicon, and mobile-friendly layout

## Tech stack

- React and Vite
- Express and Node.js
- MongoDB and Mongoose
- TMDB API

## Run locally

1. Install dependencies:

   ```bash
   npm install
   npm --prefix backend install
   ```

2. Copy `backend/.env.example` to `backend/.env` and provide a MongoDB URI, JWT secret, and TMDB credential. During local migration, an existing root `VITE_TMDB_TOKEN` is also accepted by the API, but move it to `backend/.env` before deployment.
3. Copy `.env.example` to `.env` if the API is not running on `http://localhost:6001/api`.
4. Start the API and React app together:

   ```bash
   npm run dev
   ```

The client runs at `http://localhost:5173` and the API runs at `http://localhost:6001` by default.

## API overview

| Resource | Endpoints |
| --- | --- |
| Health | `GET /api/health` |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Movies | `GET /api/movies/popular`, `/top-rated`, `/now-playing`, `/upcoming`, `/search`, `/discover`, `/genres`, `/:movieId` |
| Favorites | `GET`, `POST /api/favorites`; `DELETE /api/favorites/:movieId` |
| Watchlist | `GET`, `POST /api/watchlist`; `PATCH`, `DELETE /api/watchlist/:movieId` |
| Reviews | `GET /api/reviews/:movieId`; authenticated `POST`, `PUT`, `DELETE` on the same path |

All saved-list and review write endpoints require `Authorization: Bearer <token>`. Add a movie by posting either a TMDB movie object under `movie` or an object containing `id`/`movieId` and `title`.
