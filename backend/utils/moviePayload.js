function createHttpError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function toMovieId(value) {
  const movieId = Number(value);

  if (!Number.isSafeInteger(movieId) || movieId < 1) {
    throw createHttpError("movieId must be a positive integer");
  }

  return movieId;
}

function normalizeMoviePayload(body = {}) {
  const source = body.movie && typeof body.movie === "object" ? body.movie : body;
  const title = typeof source.title === "string" ? source.title.trim() : "";

  if (!title) {
    throw createHttpError("A movie title is required");
  }

  const voteAverage = Number(source.voteAverage ?? source.vote_average);

  return {
    movieId: toMovieId(source.movieId ?? source.id),
    title,
    posterPath: source.posterPath ?? source.poster_path ?? "",
    backdropPath: source.backdropPath ?? source.backdrop_path ?? "",
    releaseDate: source.releaseDate ?? source.release_date ?? "",
    voteAverage: Number.isFinite(voteAverage) ? voteAverage : 0,
    overview: typeof source.overview === "string" ? source.overview.trim() : "",
  };
}

module.exports = { createHttpError, normalizeMoviePayload, toMovieId };
