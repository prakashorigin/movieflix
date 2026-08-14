import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import CastList from "../components/CastList";
import MovieSlider from "../components/MovieSlider";
import TrailerModal from "../components/TrailerModal";
import {
  getBackdropUrl,
  getMovieDetails,
  getPosterUrl,
  getRecommendedMovies,
  getSimilarMovies,
} from "../services/movieApi";
import { useInfiniteMovies } from "../hooks/useInfiniteMovies";
import { useMovieContext } from "../hooks/useMovieContext";

function formatRuntime(runtime) {
  if (!runtime) return "Runtime unavailable";
  const hours = Math.floor(runtime / 60);
  const minutes = runtime % 60;
  return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
}

function formatCurrency(value) {
  if (!value) return "Unavailable";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

function DetailFact({ label, children }) {
  if (!children) return null;
  return <div><dt>{label}</dt><dd>{children}</dd></div>;
}

function MovieDetails() {
  const { id } = useParams();
  const { toggleFavorite, toggleWatchlist, isFavorite, isInWatchlist } = useMovieContext();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [trailerOpen, setTrailerOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadMovie() {
      try {
        setLoading(true);
        setError("");
        setMovie(await getMovieDetails(id, { signal: controller.signal }));
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          setError(requestError.message || "We couldn't load this movie right now.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadMovie();
    return () => controller.abort();
  }, [id]);

  const fetchSimilar = useCallback((page, options) => getSimilarMovies(id, page, options), [id]);
  const fetchRecommendations = useCallback((page, options) => getRecommendedMovies(id, page, options), [id]);
  const similar = useInfiniteMovies({ getPage: fetchSimilar, queryKey: `similar:${id}`, enabled: Boolean(id) });
  const recommendations = useInfiniteMovies({ getPage: fetchRecommendations, queryKey: `recommendations:${id}`, enabled: Boolean(id) });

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
        <Link to="/movies" className="button button-primary">Browse movies</Link>
      </section>
    );
  }

  const favorite = isFavorite(movie.id);
  const watchlisted = isInWatchlist(movie.id);
  const releaseDate = movie.release_date || "Coming soon";
  const genres = movie.genres?.map((genre) => genre.name).join(" · ") || "Movie";
  const videos = movie.videos?.results || [];
  const trailer = videos.find((video) => video.site === "YouTube" && video.official && video.type === "Trailer")
    || videos.find((video) => video.site === "YouTube" && video.type === "Trailer");
  const credits = movie.credits || {};

  return (
    <section className="movie-details-page">
      <div className="details-backdrop" style={{ backgroundImage: `url(${getBackdropUrl(movie.backdrop_path)})` }} aria-hidden="true" />

      <div className="details-shell">
        <Link to="/movies" className="back-button">← Browse movies</Link>

        <div className="details-layout">
          <img className="details-poster" src={getPosterUrl(movie.poster_path, "w780")} alt={`${movie.title} poster`} />

          <div className="details-content">
            <p className="section-label">{genres}</p>
            <h1>{movie.title}</h1>
            {movie.original_title && movie.original_title !== movie.title && <p className="original-title">Original title: {movie.original_title}</p>}
            {movie.tagline && <p className="movie-tagline">“{movie.tagline}”</p>}

            <div className="details-meta" aria-label="Movie information">
              <span>{releaseDate}</span>
              <span>★ {movie.vote_average?.toFixed(1) || "N/A"}</span>
              <span>{formatRuntime(movie.runtime)}</span>
            </div>

            <p className="details-description">{movie.overview || "A synopsis is not available for this movie yet."}</p>

            <div className="details-buttons">
              {trailer && <button className="button button-primary" type="button" onClick={() => setTrailerOpen(true)}>▶ Watch trailer</button>}
              <button className="button button-secondary" type="button" onClick={() => toggleWatchlist(movie)}>
                {watchlisted ? "✓ In watchlist" : "+ Watchlist"}
              </button>
              <button className={`icon-text-button ${favorite ? "is-active" : ""}`} type="button" onClick={() => toggleFavorite(movie)}>
                {favorite ? "♥ Saved" : "♡ Save favorite"}
              </button>
            </div>
          </div>
        </div>

        <dl className="movie-facts">
          <DetailFact label="Vote count">{movie.vote_count?.toLocaleString()}</DetailFact>
          <DetailFact label="Popularity">{movie.popularity?.toFixed(1)}</DetailFact>
          <DetailFact label="Production companies">{movie.production_companies?.map((company) => company.name).join(" · ")}</DetailFact>
          <DetailFact label="Production countries">{movie.production_countries?.map((country) => country.name).join(" · ")}</DetailFact>
          <DetailFact label="Spoken languages">{movie.spoken_languages?.map((language) => language.english_name || language.name).join(" · ")}</DetailFact>
          <DetailFact label="Budget">{formatCurrency(movie.budget)}</DetailFact>
          <DetailFact label="Revenue">{formatCurrency(movie.revenue)}</DetailFact>
          <DetailFact label="IMDb">{movie.imdb_id && <a href={`https://www.imdb.com/title/${movie.imdb_id}/`} target="_blank" rel="noreferrer">{movie.imdb_id}</a>}</DetailFact>
          <DetailFact label="Homepage">{movie.homepage && <a href={movie.homepage} target="_blank" rel="noreferrer">Visit official site</a>}</DetailFact>
        </dl>

        <CastList cast={credits.cast || []} crew={credits.crew || []} />
      </div>

      <MovieSlider eyebrow="More from TMDB" title="Similar movies" link={`/genre/${movie.genres?.[0]?.id || 28}`} collection={similar} />
      <MovieSlider eyebrow="Picked for you" title="Recommendations" link="/discover" collection={recommendations} />

      {trailerOpen && <TrailerModal video={trailer} movieTitle={movie.title} onClose={() => setTrailerOpen(false)} />}
    </section>
  );
}

export default MovieDetails;
