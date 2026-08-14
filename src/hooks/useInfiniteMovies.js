import { useCallback, useEffect, useRef, useState } from "react";

const MAX_TMDB_PAGES = 500;

function uniqueMovies(movies) {
  return [...new Map(movies.filter((movie) => movie?.id).map((movie) => [movie.id, movie])).values()];
}

export function useInfiniteMovies({ getPage, queryKey, enabled = true }) {
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(enabled);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const requestVersion = useRef(0);

  useEffect(() => {
    if (!enabled) {
      setMovies([]);
      setPage(0);
      setTotalPages(1);
      setLoading(false);
      setError("");
      return undefined;
    }

    const controller = new AbortController();
    const version = requestVersion.current + 1;
    requestVersion.current = version;

    async function loadFirstPage() {
      try {
        setLoading(true);
        setLoadingMore(false);
        setError("");

        const data = await getPage(1, { signal: controller.signal });
        if (controller.signal.aborted || requestVersion.current !== version) return;

        setMovies(uniqueMovies(data.results || []));
        setPage(data.page || 1);
        setTotalPages(Math.min(MAX_TMDB_PAGES, Math.max(1, data.total_pages || 1)));
      } catch (requestError) {
        if (requestError.name !== "AbortError" && !controller.signal.aborted) {
          setError(requestError.message || "Unable to load movies.");
          setMovies([]);
          setPage(0);
        }
      } finally {
        if (!controller.signal.aborted && requestVersion.current === version) {
          setLoading(false);
        }
      }
    }

    loadFirstPage();
    return () => controller.abort();
  }, [enabled, getPage, queryKey, reloadKey]);

  const hasMore = enabled && page > 0 && page < totalPages;

  const loadMore = useCallback(async () => {
    if (!hasMore || loading || loadingMore) return;

    const controller = new AbortController();
    const version = requestVersion.current;
    const nextPage = page + 1;

    try {
      setLoadingMore(true);
      setError("");
      const data = await getPage(nextPage, { signal: controller.signal });

      if (requestVersion.current !== version) return;

      setMovies((currentMovies) => uniqueMovies([...currentMovies, ...(data.results || [])]));
      setPage(data.page || nextPage);
      setTotalPages(Math.min(MAX_TMDB_PAGES, Math.max(1, data.total_pages || totalPages)));
    } catch (requestError) {
      if (requestError.name !== "AbortError") {
        setError(requestError.message || "Unable to load more movies.");
      }
    } finally {
      if (requestVersion.current === version) {
        setLoadingMore(false);
      }
    }
  }, [getPage, hasMore, loading, loadingMore, page, totalPages]);

  const retry = useCallback(() => setReloadKey((value) => value + 1), []);

  return {
    movies,
    page,
    totalPages,
    loading,
    loadingMore,
    error,
    hasMore,
    loadMore,
    retry,
  };
}
