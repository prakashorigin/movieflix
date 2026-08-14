function MovieSkeleton({ count = 6, compact = false }) {
  return (
    <div className={`movie-skeleton-grid ${compact ? "movie-skeleton-grid-compact" : ""}`} aria-label="Loading movies">
      {Array.from({ length: count }, (_, index) => (
        <div className="movie-skeleton" key={index} aria-hidden="true">
          <div className="movie-skeleton-poster" />
          <div className="movie-skeleton-line movie-skeleton-title" />
          <div className="movie-skeleton-line movie-skeleton-meta" />
        </div>
      ))}
    </div>
  );
}

export default MovieSkeleton;
