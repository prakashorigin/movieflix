import movieFixtures from "../data/movies";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:6001/api").replace(/\/$/, "");
const IMAGE_URL = "https://image.tmdb.org/t/p";
const useLocalMovieFallback =
  import.meta.env.DEV || import.meta.env.VITE_ENABLE_LOCAL_MOVIE_FALLBACK === "true";

const fallbackGenres = [
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 18, name: "Drama" },
  { id: 878, name: "Science Fiction" },
];

const fallbackMovies = movieFixtures.map((movie) => {
  const genre = fallbackGenres.find(
    (fallbackGenre) => fallbackGenre.name.toLowerCase() === movie.genre.toLowerCase(),
  );

  return {
    ...movie,
    poster_path: movie.poster,
    backdrop_path: movie.backdrop,
    release_date: `${movie.year}-01-01`,
    vote_average: movie.rating,
    overview: movie.description,
    genre_ids: genre ? [genre.id] : [],
    genres: genre ? [genre] : [],
    runtime: Number.parseInt(movie.duration, 10) * 60 || 120,
    tagline: "Available while the movie catalogue reconnects.",
    videos: { results: [] },
  };
});

function createFallbackPage(results) {
  return {
    page: 1,
    results,
    total_pages: 1,
    total_results: results.length,
  };
}

function getFallbackResponse(endpoint) {
  const [pathname, queryString = ""] = endpoint.split("?");
  const query = new URLSearchParams(queryString);

  if (pathname === "/movies/genres") {
    return { genres: fallbackGenres };
  }

  if (pathname === "/movies/popular") {
    return createFallbackPage(fallbackMovies);
  }

  if (pathname === "/movies/top-rated") {
    return createFallbackPage(
      [...fallbackMovies].sort((firstMovie, secondMovie) => secondMovie.vote_average - firstMovie.vote_average),
    );
  }

  if (pathname === "/movies/now-playing") {
    return createFallbackPage(
      fallbackMovies.filter((movie) => movie.category === "Trending" || movie.category === "Latest"),
    );
  }

  if (pathname === "/movies/upcoming") {
    return createFallbackPage(
      fallbackMovies.filter((movie) => movie.category === "Latest" || movie.category === "Trending"),
    );
  }

  if (pathname === "/movies/search") {
    const searchTerm = (query.get("query") || "").trim().toLowerCase();
    return createFallbackPage(
      fallbackMovies.filter((movie) => movie.title.toLowerCase().includes(searchTerm)),
    );
  }

  if (pathname === "/movies/discover") {
    const genreId = Number(query.get("genre"));
    return createFallbackPage(
      fallbackMovies.filter((movie) => movie.genre_ids.includes(genreId)),
    );
  }

  const detailsMatch = pathname.match(/^\/movies\/(\d+)$/);
  if (detailsMatch) {
    const movie = fallbackMovies.find((item) => item.id === Number(detailsMatch[1]));
    if (movie) return movie;
  }

  if (/^\/movies\/\d+\/(credits|videos)$/.test(pathname)) {
    return { results: [], cast: [], crew: [] };
  }

  return null;
}

// ======================================
// COMMON API REQUEST
// ======================================

async function apiRequest(endpoint) {
  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: "GET",
      headers: { accept: "application/json" },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Movie API Error: ${response.status}`);
    }

    return response.json();
  } catch (error) {
    const fallbackResponse = useLocalMovieFallback && getFallbackResponse(endpoint);

    if (error instanceof TypeError && fallbackResponse) {
      console.warn("Movie API is unavailable; using local movie previews.");
      return fallbackResponse;
    }

    throw error;
  }
}

// ======================================
// POPULAR MOVIES
// ======================================

export async function getPopularMovies(page = 1) {
  return apiRequest(`/movies/popular?page=${page}`);
}

// ======================================
// TOP RATED MOVIES
// ======================================

export async function getTopRatedMovies(page = 1) {
  return apiRequest(`/movies/top-rated?page=${page}`);
}

// ======================================
// NOW PLAYING
// ======================================

export async function getNowPlayingMovies(page = 1) {
  return apiRequest(`/movies/now-playing?page=${page}`);
}

// ======================================
// UPCOMING
// ======================================

export async function getUpcomingMovies(page = 1) {
  return apiRequest(`/movies/upcoming?page=${page}`);
}

// ======================================
// SEARCH
// ======================================

export async function searchMovies(query, page = 1) {
  return apiRequest(`/movies/search?query=${encodeURIComponent(query)}&page=${page}`);
}

// ======================================
// MOVIES BY GENRE
// ======================================

export async function getMoviesByGenre(genreId, page = 1) {
  return apiRequest(`/movies/discover?genre=${genreId}&page=${page}`);
}

// ======================================
// GENRES
// ======================================

export async function getGenres() {
  return apiRequest("/movies/genres");
}

// ======================================
// MOVIE DETAILS
// ======================================

export async function getMovieDetails(movieId) {
  return apiRequest(`/movies/${movieId}`);
}

// ======================================
// MOVIE CREDITS
// ======================================

export async function getMovieCredits(movieId) {
  return apiRequest(`/movies/${movieId}/credits`);
}

// ======================================
// MOVIE VIDEOS
// ======================================

export async function getMovieVideos(movieId) {
  return apiRequest(`/movies/${movieId}/videos`);
}

// ======================================
// POSTER URL
// ======================================

export function getPosterUrl(posterPath, size = "w500") {
  if (!posterPath) {
    return "https://placehold.co/500x750/191923/F2F2F4?text=No+Poster";
  }

  if (posterPath.startsWith("http")) {
    return posterPath;
  }

  return `${IMAGE_URL}/${size}${posterPath}`;
}

// ======================================
// BACKDROP URL
// ======================================

export function getBackdropUrl(backdropPath, size = "original") {
  if (!backdropPath) {
    return "https://placehold.co/1280x720/191923/F2F2F4?text=MovieFlix";
  }

  if (backdropPath.startsWith("http")) {
    return backdropPath;
  }

  return `${IMAGE_URL}/${size}${backdropPath}`;
}
