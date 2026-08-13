import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  getBackdropUrl,
  getMovieDetails,
  getPosterUrl,
} from "../services/movieApi";
import { useMovieContext } from "../hooks/useMovieContext";

function formatRuntime(runtime) {
  if (!runtime) return "Runtime unavailable";

  const hours = Math.floor(runtime / 60);
  const minutes = runtime % 60;

  return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
}

function MovieDetails() {
  const { id } = useParams();
  const { toggleFavorite, toggleWatchlist, isFavorite, isInWatchlist } =
    useMovieContext();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadMovie() {
      try {
        setLoading(true);
        setError("");
        setMovie(await getMovieDetails(id));
      } catch (requestError) {
        console.error("Movie details error:", requestError);
        setError("We couldn't load this movie right now.");
      } finally {
        setLoading(false);
      }
    }

    loadMovie();
  }, [id]);

  if (loading) {
    return (
      <section className="page-status" aria-live="polite">
        <div className="loading-spinner" />
        <h1>Loading movie details…</h1>
      </section>
    );
  }

  if (error || !movie) {
    return (
      <section className="page-status page-status-error">
        <span className="status-icon" aria-hidden="true">⚠</span>
        <h1>Movie unavailable</h1>
        <p>{error || "This movie could not be found."}</p>
        <Link to="/movies" className="button button-primary">
          Browse movies
        </Link>
      </section>
    );
  }

  const favorite = isFavorite(movie.id);
  const watchlisted = isInWatchlist(movie.id);
  const releaseYear = movie.release_date?.slice(0, 4) || "Coming soon";
  const genres = movie.genres?.map((genre) => genre.name).join(" · ") || "Movie";
  const trailer = movie.videos?.results?.find(
    (video) => video.site === "YouTube" && video.type === "Trailer",
  );

  return (
    <section className="movie-details-page">
      <div
        className="details-backdrop"
        style={{ backgroundImage: `url(${getBackdropUrl(movie.backdrop_path)})` }}
        aria-hidden="true"
      />
      <div className="details-shell">
        <Link to="/movies" className="back-button">← Browse movies</Link>

        <div className="details-layout">
          <img
            className="details-poster"
            src={getPosterUrl(movie.poster_path, "w780")}
            alt={`${movie.title} poster`}
          />

          <div className="details-content">
            <p className="section-label">{genres}</p>
            <h1>{movie.title}</h1>
            {movie.tagline && <p className="movie-tagline">“{movie.tagline}”</p>}

            <div className="details-meta" aria-label="Movie information">
              <span>{releaseYear}</span>
              <span>★ {movie.vote_average?.toFixed(1) || "N/A"}</span>
              <span>{formatRuntime(movie.runtime)}</span>
            </div>

            <p className="details-description">
              {movie.overview || "A synopsis is not available for this movie yet."}
            </p>

            <div className="details-buttons">
              {trailer && (
                <a
                  className="button button-primary"
                  href={`https://www.youtube.com/watch?v=${trailer.key}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  ▶ Watch trailer
                </a>
              )}
              <button
                className="button button-secondary"
                type="button"
                onClick={() => toggleWatchlist(movie)}
              >
                {watchlisted ? "✓ In watchlist" : "+ Watchlist"}
              </button>
              <button
                className={`icon-text-button ${favorite ? "is-active" : ""}`}
                type="button"
                onClick={() => toggleFavorite(movie)}
              >
                {favorite ? "♥ Saved" : "♡ Save favorite"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default MovieDetails;
