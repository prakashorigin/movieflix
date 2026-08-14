import { useEffect, useRef } from "react";

import ErrorState from "./ErrorState";
import MovieGrid from "./MovieGrid";
import MovieSkeleton from "./MovieSkeleton";

function InfiniteMovieGrid({ collection, emptyTitle = "No movies found", emptyMessage = "Try another search or filter." }) {
  const sentinelRef = useRef(null);
  const {
    movies,
    page,
    totalPages,
    loading,
    loadingMore,
    error,
    hasMore,
    loadMore,
    retry,
  } = collection;

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || loading || loadingMore) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) loadMore();
      },
      { rootMargin: "420px 0px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loadMore, loading, loadingMore]);

  if (loading) {
    return <MovieSkeleton count={12} />;
  }

  if (error && movies.length === 0) {
    return <ErrorState message={error} onRetry={retry} />;
  }

  if (movies.length === 0) {
    return (
      <div className="no-results">
        <div aria-hidden="true">🎬</div>
        <h2>{emptyTitle}</h2>
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <>
      <MovieGrid movies={movies} />

      <div className="infinite-load-area" ref={sentinelRef}>
        {error && <ErrorState compact message={error} onRetry={loadMore} />}

        {loadingMore && <MovieSkeleton count={6} compact />}

        {!loadingMore && hasMore && (
          <button className="button button-secondary" type="button" onClick={loadMore}>
            Load more movies
          </button>
        )}

        {!loadingMore && !hasMore && (
          <p className="catalogue-end">You’ve reached the end of these results.</p>
        )}

        <p className="catalogue-page-status">
          {page > 0 ? `Showing page ${page} of ${totalPages}` : ""}
        </p>
      </div>
    </>
  );
}

export default InfiniteMovieGrid;
