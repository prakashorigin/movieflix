import { useRef } from "react";
import { Link } from "react-router-dom";

import ErrorState from "./ErrorState";
import MovieCard from "./MovieCard";
import MovieSkeleton from "./MovieSkeleton";

function MovieSlider({
  eyebrow,
  title,
  link,
  collection,
}) {
  const trackRef = useRef(null);
  const { movies, loading, loadingMore, error, hasMore, loadMore, retry } = collection;

  function scrollByCards(direction) {
    const track = trackRef.current;
    if (!track) return;

    track.scrollBy({ left: direction * track.clientWidth * 0.86, behavior: "smooth" });
  }

  function loadWhenNearEnd() {
    const track = trackRef.current;
    if (!track || !hasMore || loadingMore || loading) return;

    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 360) {
      loadMore();
    }
  }

  function handleWheel(event) {
    const track = trackRef.current;
    if (!track || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

    event.preventDefault();
    track.scrollBy({ left: event.deltaY, behavior: "auto" });
  }

  return (
    <section className="movie-section">
      <div className="section-header">
        <div>
          <p className="section-label">{eyebrow}</p>
          <h2>{title}</h2>
        </div>

        <div className="slider-header-actions">
          <button type="button" className="slider-button" onClick={() => scrollByCards(-1)} aria-label={`Scroll ${title} left`}>
            ←
          </button>
          <button type="button" className="slider-button" onClick={() => scrollByCards(1)} aria-label={`Scroll ${title} right`}>
            →
          </button>
          <Link to={link} className="text-link">View all <span aria-hidden="true">→</span></Link>
        </div>
      </div>

      {loading && <MovieSkeleton count={7} compact />}

      {!loading && error && movies.length === 0 && <ErrorState compact message={error} onRetry={retry} />}

      {!loading && !error && movies.length === 0 && (
        <p className="no-slider-results">No movies are available in this collection right now.</p>
      )}

      {!loading && movies.length > 0 && (
        <>
          <div
            className="movie-slider-track"
            ref={trackRef}
            onScroll={loadWhenNearEnd}
            onWheel={handleWheel}
            tabIndex="0"
            aria-label={`${title} movie carousel`}
          >
            {movies.map((movie) => (
              <div className="movie-slider-card" key={movie.id}>
                <MovieCard movie={movie} />
              </div>
            ))}

            {loadingMore && <MovieSkeleton count={2} compact />}
          </div>

          {error && <ErrorState compact message={error} onRetry={loadMore} />}

          {hasMore && !loadingMore && (
            <button className="slider-load-more" type="button" onClick={loadMore}>
              Load more {title.toLowerCase()}
            </button>
          )}
        </>
      )}
    </section>
  );
}

export default MovieSlider;
