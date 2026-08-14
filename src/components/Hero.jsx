import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getBackdropUrl, getMovieVideos, getPosterUrl } from "../services/movieApi";
import { useMovieContext } from "../hooks/useMovieContext";
import TrailerModal from "./TrailerModal";

function Hero({ movies = [], loading = false }) {
  const { toggleWatchlist, isInWatchlist } = useMovieContext();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [trailer, setTrailer] = useState(null);
  const [trailerOpen, setTrailerOpen] = useState(false);

  // ======================================
  // KEEP A FOCUSED, DYNAMIC FEATURE ROTATION
  // ======================================

  const featuredMovies = movies
    .filter((movie) => movie.backdrop_path)
    .slice(0, 5);

  // ======================================
  // KEEP INDEX VALID
  // ======================================

  useEffect(() => {
    if (currentIndex >= featuredMovies.length) {
      setCurrentIndex(0);
    }
  }, [featuredMovies.length, currentIndex]);

  // ======================================
  // CURRENT MOVIE
  // ======================================

  const movie = featuredMovies[currentIndex];

  useEffect(() => {
    if (!movie?.id) {
      setTrailer(null);
      return undefined;
    }

    const controller = new AbortController();
    setTrailer(null);

    getMovieVideos(movie.id, { signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        const videos = data.results || [];
        setTrailer(
          videos.find((video) => video.site === "YouTube" && video.official && video.type === "Trailer")
            || videos.find((video) => video.site === "YouTube" && video.type === "Trailer")
            || null,
        );
      })
      .catch((error) => {
        if (error.name !== "AbortError") setTrailer(null);
      });

    return () => controller.abort();
  }, [movie?.id]);

  // ======================================
  // NEXT SLIDE
  // ======================================

  const nextSlide = () => {
    if (featuredMovies.length === 0) return;

    setCurrentIndex((previousIndex) => {
      return previousIndex === featuredMovies.length - 1
        ? 0
        : previousIndex + 1;
    });
  };

  // ======================================
  // PREVIOUS SLIDE
  // ======================================

  const previousSlide = () => {
    if (featuredMovies.length === 0) return;

    setCurrentIndex((previousIndex) => {
      return previousIndex === 0
        ? featuredMovies.length - 1
        : previousIndex - 1;
    });
  };

  const selectSlide = (index) => {
    setCurrentIndex(index);
  };

  // ======================================
  // AUTO SLIDE
  // ======================================

  useEffect(() => {
    if (featuredMovies.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((previousIndex) => {
        return previousIndex === featuredMovies.length - 1
          ? 0
          : previousIndex + 1;
      });
    }, 7000);

    return () => clearInterval(interval);
  }, [featuredMovies.length]);

  // ======================================
  // NO MOVIES
  // ======================================

  if (!movie) {
    return loading ? <section className="hero-loading" aria-label="Loading featured movies" /> : null;
  }

  // ======================================
  // RELEASE YEAR
  // ======================================

  const releaseYear = movie.release_date
    ? movie.release_date.substring(0, 4)
    : "N/A";

  // ======================================
  // RATING
  // ======================================

  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "N/A";

  // ======================================
  // WATCHLIST STATUS
  // ======================================

  const watchlisted = isInWatchlist(movie.id);

  // ======================================
  // WATCHLIST HANDLER
  // ======================================

  const handleWatchlist = () => {
    toggleWatchlist(movie);
  };

  // ======================================
  // UI
  // ======================================

  return (
    <section
      className="hero-slider"
      style={{
        backgroundImage: `
          linear-gradient(
            90deg,
            #09090b 0%,
            rgba(9, 9, 11, 0.88) 28%,
            rgba(9, 9, 11, 0.50) 60%,
            rgba(9, 9, 11, 0.25) 100%
          ),
          linear-gradient(
            0deg,
            #09090b 0%,
            transparent 50%
          ),
          url(${getBackdropUrl(movie.backdrop_path)})
        `,
      }}
    >
      {/* ==================================
          HERO CONTENT
      ================================== */}

      <div className="hero-content" key={movie.id}>
        <div className="hero-label">🔥 FEATURED MOVIE</div>

        <h1 className="hero-title">{movie.title}</h1>

        <div className="hero-meta">
          <span>📅 {releaseYear}</span>

          <span>⭐ {rating}</span>

          <span>🎬 Movie</span>
        </div>

        <p className="hero-description">
          {movie.overview ||
            "Discover this amazing movie and explore its story, characters and adventure."}
        </p>

        {/* ==================================
            BUTTONS
        ================================== */}

        <div className="hero-buttons">
          <button
            type="button"
            className="hero-primary-button"
            onClick={() => setTrailerOpen(true)}
            disabled={!trailer}
            title={trailer ? "Watch trailer" : "Trailer unavailable"}
          >
            ▶ Watch trailer
          </button>

          <Link to={`/movie/${movie.id}`} className="hero-primary-button">
            View details
          </Link>

          <button
            type="button"
            className="hero-secondary-button"
            onClick={handleWatchlist}
          >
            {watchlisted ? "✓ In Watchlist" : "+ Watchlist"}
          </button>
        </div>
      </div>

      {featuredMovies.length > 1 && (
        <div className="hero-carousel" aria-label="Featured movie carousel">
          <div className="hero-carousel-controls">
            <button
              type="button"
              className="hero-carousel-button"
              onClick={previousSlide}
            >
              <span aria-hidden="true">←</span> Previous
            </button>

            <button
              type="button"
              className="hero-carousel-button"
              onClick={nextSlide}
            >
              Next <span aria-hidden="true">→</span>
            </button>
          </div>

          <div className="hero-filmstrip" aria-label="Choose a featured movie">
            {featuredMovies.map((featuredMovie, index) => (
              <button
                type="button"
                key={featuredMovie.id}
                className={
                  index === currentIndex
                    ? "hero-movie-picker is-current"
                    : "hero-movie-picker"
                }
                onClick={() => selectSlide(index)}
                aria-pressed={index === currentIndex}
              >
                <img
                  src={getPosterUrl(featuredMovie.poster_path, "w185")}
                  alt=""
                />
                <span>{featuredMovie.title}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {trailerOpen && (
        <TrailerModal
          video={trailer}
          movieTitle={movie.title}
          onClose={() => setTrailerOpen(false)}
        />
      )}
    </section>
  );
}

export default Hero;
