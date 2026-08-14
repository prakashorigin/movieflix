const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:6001/api").replace(/\/$/, "");
const IMAGE_URL = "https://image.tmdb.org/t/p";
const CACHE_TTL = 5 * 60 * 1000;

const responseCache = new Map();
const inFlightRequests = new Map();

function cacheKey(endpoint) {
  return `${API_URL}${endpoint}`;
}

function getCachedResponse(key) {
  const cached = responseCache.get(key);

  if (!cached || Date.now() - cached.createdAt > CACHE_TTL) {
    responseCache.delete(key);
    return null;
  }

  return cached.data;
}

function createApiError(status, payload) {
  const error = new Error(payload?.message || `Movie API error: ${status}`);
  error.status = status;
  return error;
}

async function request(endpoint, signal) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "GET",
    headers: { accept: "application/json" },
    signal,
  });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw createApiError(response.status, payload);
  }

  return payload;
}

function apiRequest(endpoint, { signal, force = false } = {}) {
  const key = cacheKey(endpoint);

  if (!force) {
    const cached = getCachedResponse(key);
    if (cached) return Promise.resolve(cached);

    if (!signal && inFlightRequests.has(key)) {
      return inFlightRequests.get(key);
    }
  }

  const pendingRequest = request(endpoint, signal).then((data) => {
    responseCache.set(key, { data, createdAt: Date.now() });
    return data;
  });

  if (!signal) {
    inFlightRequests.set(key, pendingRequest);
    pendingRequest.then(
      () => inFlightRequests.delete(key),
      () => inFlightRequests.delete(key),
    );
  }

  return pendingRequest;
}

function withPage(endpoint, page) {
  return `${endpoint}${endpoint.includes("?") ? "&" : "?"}page=${page}`;
}

function serialiseParams(params = {}) {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, String(value));
    }
  });

  return query.toString();
}

export function getPopularMovies(page = 1, options) {
  return apiRequest(withPage("/movies/popular", page), options);
}

export function getTopRatedMovies(page = 1, options) {
  return apiRequest(withPage("/movies/top-rated", page), options);
}

export function getNowPlayingMovies(page = 1, options) {
  return apiRequest(withPage("/movies/now-playing", page), options);
}

export function getUpcomingMovies(page = 1, options) {
  return apiRequest(withPage("/movies/upcoming", page), options);
}

export function searchMovies(query, page = 1, options) {
  return apiRequest(`/movies/search?${serialiseParams({ query, page })}`, options);
}

export function discoverMovies(filters = {}, page = 1, options) {
  return apiRequest(`/movies/discover?${serialiseParams({ ...filters, page })}`, options);
}

export function getMoviesByGenre(genreId, page = 1, options) {
  return discoverMovies({ genre: genreId }, page, options);
}

export function getGenres(options) {
  return apiRequest("/movies/genres", options);
}

export function getMovieDetails(movieId, options) {
  return apiRequest(`/movies/${movieId}`, options);
}

export function getMovieCredits(movieId, options) {
  return apiRequest(`/movies/${movieId}/credits`, options);
}

export function getMovieVideos(movieId, options) {
  return apiRequest(`/movies/${movieId}/videos`, options);
}

export function getSimilarMovies(movieId, page = 1, options) {
  return apiRequest(withPage(`/movies/${movieId}/similar`, page), options);
}

export function getRecommendedMovies(movieId, page = 1, options) {
  return apiRequest(withPage(`/movies/${movieId}/recommendations`, page), options);
}

export function clearMovieApiCache() {
  responseCache.clear();
}

export function getImageUrl(imagePath, size = "w500", fallbackText = "Image unavailable") {
  if (!imagePath) {
    return `https://placehold.co/500x750/191923/F2F2F4?text=${encodeURIComponent(fallbackText)}`;
  }

  if (imagePath.startsWith("http")) {
    return imagePath;
  }

  return `${IMAGE_URL}/${size}${imagePath}`;
}

export function getPosterUrl(posterPath, size = "w500") {
  return getImageUrl(posterPath, size, "No poster");
}

export function getBackdropUrl(backdropPath, size = "original") {
  return getImageUrl(backdropPath, size, "MovieFlix");
}
