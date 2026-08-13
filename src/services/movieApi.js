const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:6001/api").replace(/\/$/, "");
const IMAGE_URL = "https://image.tmdb.org/t/p";

// ======================================
// COMMON API REQUEST
// ======================================

async function apiRequest(endpoint) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "GET",
    headers: { accept: "application/json" },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Movie API Error: ${response.status}`);
  }

  return response.json();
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
