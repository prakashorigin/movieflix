import { Link } from "react-router-dom";

import { getPosterUrl } from "../services/movieApi";
import { useMovieContext } from "../hooks/useMovieContext";

function MovieCard({ movie }) {
  const { toggleFavorite, isFavorite } = useMovieContext();
  const favorite = isFavorite(movie.id);
  const releaseYear = movie.release_date?.slice(0, 4) || movie.year || "Coming soon";
  const rating = movie.vote_average ?? movie.rating;

  return (
    <article className="movie-card">
      <div className="movie-poster">
        <Link to={`/movie/${movie.id}`} aria-label={`View ${movie.title}`}>
          <img
            src={getPosterUrl(movie.poster_path || movie.poster)}
            alt={`${movie.title} poster`}
            loading="lazy"
          />
        </Link>
        <span className="movie-rating">★ {rating ? Number(rating).toFixed(1) : "N/A"}</span>
        <button
          className={`favorite-button ${favorite ? "favorite-active" : ""}`}
          type="button"
          aria-label={favorite ? `Remove ${movie.title} from favorites` : `Add ${movie.title} to favorites`}
          onClick={() => toggleFavorite(movie)}
        >
          {favorite ? "♥" : "♡"}
        </button>
        <Link to={`/movie/${movie.id}`} className="play-button" aria-label={`View ${movie.title}`}>
          ▶
        </Link>
      </div>

      <Link to={`/movie/${movie.id}`} className="movie-info">
        <h3 className="movie-title">{movie.title}</h3>
        <p className="movie-meta">{releaseYear} <span>•</span> Movie</p>
      </Link>
    </article>
  );
}

export default MovieCard;
