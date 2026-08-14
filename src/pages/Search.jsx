import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import SearchBar from "../components/SearchBar";
import InfiniteMovieGrid from "../components/InfiniteMovieGrid";
import { searchMovies } from "../services/movieApi";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { useInfiniteMovies } from "../hooks/useInfiniteMovies";

function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryFromUrl = searchParams.get("q") || "";
  const [query, setQuery] = useState(queryFromUrl);
  const debouncedQuery = useDebouncedValue(query.trim());

  useEffect(() => {
    setQuery(queryFromUrl);
  }, [queryFromUrl]);

  useEffect(() => {
    if (debouncedQuery === queryFromUrl) return;

    setSearchParams(debouncedQuery ? { q: debouncedQuery } : {});
  }, [debouncedQuery, queryFromUrl, setSearchParams]);

  const getPage = useCallback(
    (page, options) => searchMovies(debouncedQuery, page, options),
    [debouncedQuery],
  );

  const collection = useInfiniteMovies({
    getPage,
    queryKey: debouncedQuery,
    enabled: Boolean(debouncedQuery),
  });

  return (
    <div className="movies-page search-page">
      <section className="movies-header">
        <p className="section-label">Search TMDB</p>
        <h1>Find a movie</h1>
        <p className="movies-description">Search titles and keep browsing every matching TMDB result.</p>
      </section>

      <div className="standalone-search">
        <SearchBar searchTerm={query} setSearchTerm={setQuery} />
        {query !== debouncedQuery && <p className="search-pending">Searching…</p>}
      </div>

      {debouncedQuery ? (
        <section className="search-results">
          <div className="movie-results-header">
            <div>
              <h2>Results for “{debouncedQuery}”</h2>
              <p>More results load while you scroll.</p>
            </div>
            <button type="button" className="refresh-button" onClick={collection.retry}>↻ Refresh</button>
          </div>
          <InfiniteMovieGrid
            collection={collection}
            emptyTitle="No matching movies"
            emptyMessage="Try a different title or spelling."
          />
        </section>
      ) : (
        <div className="no-results search-empty-state">
          <div aria-hidden="true">⌕</div>
          <h2>What would you like to watch?</h2>
          <p>Start typing to search the current TMDB movie catalogue.</p>
        </div>
      )}
    </div>
  );
}

export default Search;
