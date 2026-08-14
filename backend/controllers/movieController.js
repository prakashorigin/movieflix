const { createHttpError, toMovieId } = require("../utils/moviePayload");

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const MAX_TMDB_PAGE = 500;
const ALLOWED_DISCOVER_SORTS = new Set([
  "popularity.desc",
  "popularity.asc",
  "vote_average.desc",
  "vote_average.asc",
  "primary_release_date.desc",
  "primary_release_date.asc",
  "revenue.desc",
  "revenue.asc",
  "vote_count.desc",
  "vote_count.asc",
]);

function getPage(value) {
  if (value === undefined) return 1;

  const page = Number(value);

  if (!Number.isSafeInteger(page) || page < 1 || page > MAX_TMDB_PAGE) {
    throw createHttpError(`page must be an integer between 1 and ${MAX_TMDB_PAGE}`);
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
      const upstreamMessages = {
        401: "TMDB authentication failed. Check the server TMDB credential.",
        403: "TMDB denied this request.",
        404: "Movie resource not found",
        429: "Movie catalogue is busy. Please try again shortly.",
      };
      const error = createHttpError(
        upstreamMessages[response.status] || "Movie catalogue service is temporarily unavailable",
        response.status === 404 ? 404 : response.status === 429 ? 429 : 502,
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
  const genreId = req.query.genre ? toMovieId(req.query.genre) : undefined;
  const year = req.query.year ? Number(req.query.year) : undefined;
  const rating = req.query.rating ? Number(req.query.rating) : undefined;
  const language = typeof req.query.language === "string" ? req.query.language.trim() : "";
  const region = typeof req.query.region === "string" ? req.query.region.trim().toUpperCase() : "";
  const sortBy = typeof req.query.sortBy === "string" ? req.query.sortBy : "popularity.desc";

  if (year && (!Number.isSafeInteger(year) || year < 1888 || year > new Date().getFullYear() + 2)) {
    throw createHttpError("year must be a valid release year");
  }

  if (rating !== undefined && (!Number.isFinite(rating) || rating < 0 || rating > 10)) {
    throw createHttpError("rating must be a number between 0 and 10");
  }

  if (language && !/^[a-z]{2,3}$/i.test(language)) {
    throw createHttpError("language must be a valid ISO language code");
  }

  if (region && !/^[A-Z]{2}$/.test(region)) {
    throw createHttpError("region must be a valid two-letter country code");
  }

  if (!ALLOWED_DISCOVER_SORTS.has(sortBy)) {
    throw createHttpError("sortBy is not supported");
  }

  const data = await tmdbRequest("/discover/movie", {
    with_genres: genreId,
    language: req.query.displayLanguage || "en-US",
    page: getPage(req.query.page),
    primary_release_year: year,
    "vote_average.gte": rating,
    with_original_language: language || undefined,
    region: region || undefined,
    sort_by: sortBy,
    include_adult: "false",
    include_video: "false",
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

async function getSimilarMovies(req, res) {
  const movieId = toMovieId(req.params.movieId);
  const data = await tmdbRequest(`/movie/${movieId}/similar`, {
    language: req.query.language || "en-US",
    page: getPage(req.query.page),
  });
  res.json(data);
}

async function getRecommendedMovies(req, res) {
  const movieId = toMovieId(req.params.movieId);
  const data = await tmdbRequest(`/movie/${movieId}/recommendations`, {
    language: req.query.language || "en-US",
    page: getPage(req.query.page),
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
  getSimilarMovies,
  getRecommendedMovies,
};
