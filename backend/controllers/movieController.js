const { createHttpError, toMovieId } = require("../utils/moviePayload");

const TMDB_BASE_URL = "https://api.themoviedb.org/3";

function getPage(value) {
  if (value === undefined) return 1;

  const page = Number(value);

  if (!Number.isSafeInteger(page) || page < 1 || page > 500) {
    throw createHttpError("page must be an integer between 1 and 500");
  }

  return page;
}

function getTmdbCredential() {
  const credential =
    process.env.TMDB_READ_ACCESS_TOKEN || process.env.TMDB_API_KEY || process.env.VITE_TMDB_TOKEN;

  if (!credential) {
    throw createHttpError(
      "Movie catalogue is not configured. Add TMDB_READ_ACCESS_TOKEN or TMDB_API_KEY to backend/.env.",
      503,
    );
  }

  return credential;
}

async function tmdbRequest(pathname, params = {}) {
  const credential = getTmdbCredential();
  const url = new URL(`${TMDB_BASE_URL}${pathname}`);
  const headers = { accept: "application/json" };

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, value);
    }
  }

  if (credential.startsWith("eyJ")) {
    headers.Authorization = `Bearer ${credential}`;
  } else {
    url.searchParams.set("api_key", credential);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  try {
    const response = await fetch(url, { headers, signal: controller.signal });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const error = createHttpError(
        response.status === 404 ? "Movie resource not found" : "Movie catalogue service is temporarily unavailable",
        response.status === 404 ? 404 : 502,
      );
      error.upstream = data;
      throw error;
    }

    return data;
  } catch (error) {
    if (error.name === "AbortError") {
      throw createHttpError("Movie catalogue request timed out", 504);
    }

    if (!error.statusCode) {
      throw createHttpError("Movie catalogue service is temporarily unavailable", 502);
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function catalogue(pathname) {
  return async function fetchCatalogue(req, res) {
    const data = await tmdbRequest(pathname, {
      language: req.query.language || "en-US",
      page: getPage(req.query.page),
    });
    res.json(data);
  };
}

const getPopularMovies = catalogue("/movie/popular");
const getTopRatedMovies = catalogue("/movie/top_rated");
const getNowPlayingMovies = catalogue("/movie/now_playing");
const getUpcomingMovies = catalogue("/movie/upcoming");

async function searchMovies(req, res) {
  const query = typeof req.query.query === "string" ? req.query.query.trim() : "";

  if (!query) {
    throw createHttpError("query is required");
  }

  const data = await tmdbRequest("/search/movie", {
    query,
    language: req.query.language || "en-US",
    page: getPage(req.query.page),
    include_adult: "false",
  });
  res.json(data);
}

async function discoverMovies(req, res) {
  const genreId = toMovieId(req.query.genre);
  const data = await tmdbRequest("/discover/movie", {
    with_genres: genreId,
    language: req.query.language || "en-US",
    page: getPage(req.query.page),
    sort_by: req.query.sortBy || "popularity.desc",
    include_adult: "false",
  });
  res.json(data);
}

async function getGenres(req, res) {
  const data = await tmdbRequest("/genre/movie/list", {
    language: req.query.language || "en",
  });
  res.json(data);
}

async function getMovieDetails(req, res) {
  const movieId = toMovieId(req.params.movieId);
  const data = await tmdbRequest(`/movie/${movieId}`, {
    language: req.query.language || "en-US",
    append_to_response: "videos,credits",
  });
  res.json(data);
}

async function getMovieCredits(req, res) {
  const movieId = toMovieId(req.params.movieId);
  const data = await tmdbRequest(`/movie/${movieId}/credits`, {
    language: req.query.language || "en-US",
  });
  res.json(data);
}

async function getMovieVideos(req, res) {
  const movieId = toMovieId(req.params.movieId);
  const data = await tmdbRequest(`/movie/${movieId}/videos`, {
    language: req.query.language || "en-US",
  });
  res.json(data);
}

module.exports = {
  getPopularMovies,
  getTopRatedMovies,
  getNowPlayingMovies,
  getUpcomingMovies,
  searchMovies,
  discoverMovies,
  getGenres,
  getMovieDetails,
  getMovieCredits,
  getMovieVideos,
};
