import { Link } from "react-router-dom";

import { getBackdropUrl } from "../services/movieApi";

import { useMovieContext } from "../hooks/useMovieContext";

function Hero({ movie }) {
  const { toggleWatchlist, isInWatchlist } = useMovieContext();

  const watchlisted = isInWatchlist(movie.id);

  const releaseYear = movie.release_date
    ? movie.release_date.substring(0, 4)
    : "N/A";

  const backdrop = getBackdropUrl(movie.backdrop_path);

  return (
    <section
      className="hero-movie"
      style={{
        backgroundImage: `
          linear-gradient(
            90deg,
            #0b0b0f 5%,
            rgba(11,11,15,0.9) 35%,
            rgba(11,11,15,0.25) 75%,
            #0b0b0f 100%
          ),
          url(${backdrop})
        `,
      }}
    >
      <div className="hero-movie-content">
        <p className="hero-movie-label">🔥 FEATURED MOVIE</p>

        <h1>{movie.title}</h1>

        <div className="hero-movie-meta">
          <span>📅 {releaseYear}</span>

          <span>
            ⭐ {movie.vote_average ? movie.vote_average.toFixed(1) : "N/A"}
          </span>

          <span>🎬 Movie</span>
        </div>

        <p className="hero-movie-description">
          {movie.overview || "Discover this movie on MovieFlix."}
        </p>

        <div className="hero-movie-buttons">
          <Link to={`/movie/${movie.id}`} className="hero-watch-button">
            ▶ View Details
          </Link>

          <button
            className="hero-list-button"
            onClick={() => {
              toggleWatchlist(movie);
            }}
          >
            {watchlisted ? "✓ In Watchlist" : "+ Watchlist"}
          </button>
        </div>
      </div>
    </section>
  );
}

export default Hero;
