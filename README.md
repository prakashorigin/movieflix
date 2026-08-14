# MovieFlix — TMDB Movie Discovery

MovieFlix is a React and Express movie-discovery app that retrieves current catalogue data from [TMDB](https://www.themoviedb.org/). It does not ship a static movie dataset: every catalogue page, search, filter, movie detail, trailer, cast list, recommendation, and similar-movie section is requested dynamically through the backend proxy.

## Features

- Dynamic TMDB now-playing, popular, top-rated, and upcoming carousels
- Dedicated category pages with infinite scrolling and a **Load more** fallback
- Search with a 400 ms debounce, URL state, caching, cancellation, and pagination
- Discover filters for genre, sort, release year, rating, original language, and region
- Shareable discover URLs and dedicated genre pages
- Full movie details: trailer modal, cast, key crew, production information, financial data, related movies, and recommendations
- Responsive, keyboard-accessible sliders and cards with loading, empty, and retry states
- Local favorites/watchlist UI plus Express/MongoDB APIs for accounts, favorites, watchlists, and reviews
- Short-lived client response cache and request deduplication to reduce unnecessary API requests

. Start the frontend and backend together.

   ```bash
   npm run dev
   ```

The client runs on `http://localhost:5173`; the API runs on `http://localhost:6001` by default.

## API overview

| Resource | Endpoints |
| --- | --- |
| Catalogue | `GET /api/movies/popular`, `/top-rated`, `/now-playing`, `/upcoming` |
| Search and discover | `GET /api/movies/search?query=…`, `/discover?genre=…&year=…&rating=…&sortBy=…` |
| Movie information | `GET /api/movies/:movieId`, `/:movieId/credits`, `/:movieId/videos`, `/:movieId/similar`, `/:movieId/recommendations` |
| Genres | `GET /api/movies/genres` |
| Account data | Auth, favorites, watchlist, and review routes under `/api` |

TMDB delivers results in pages. MovieFlix appends each available page and deduplicates by TMDB movie ID; it does not download or claim to contain TMDB’s entire catalogue.

## Verification

```bash
npm run build
npm run lint
```

## TMDB attribution

This product uses the TMDB API but is not endorsed or certified by TMDB.
