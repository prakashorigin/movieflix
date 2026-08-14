import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  getNowPlayingMovies,
  getPopularMovies,
  getTopRatedMovies,
  getUpcomingMovies,
  getGenres,
  getMoviesByGenre,
  searchMovies,
} from "../services/movieApi";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { useInfiniteMovies } from "../hooks/useInfiniteMovies";
import InfiniteMovieGrid from "../components/InfiniteMovieGrid";

const catalogueCategories = {
  popular: { getMovies: getPopularMovies, title: "Popular Movies" },
  "top-rated": { getMovies: getTopRatedMovies, title: "Top Rated Movies" },
  "now-playing": { getMovies: getNowPlayingMovies, title: "Now Playing" },
  upcoming: { getMovies: getUpcomingMovies, title: "Upcoming Movies" },
};

function Movies({ category: categoryProp }) {
  const [urlSearchParams] = useSearchParams();
  const requestedCategory = categoryProp || urlSearchParams.get("category") || "popular";
  const category = catalogueCategories[requestedCategory] ? requestedCategory : "popular";
  const [genres, setGenres] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [selectedGenre, setSelectedGenre] = useState(() => urlSearchParams.get("genre") || "");
  const debouncedSearch = useDebouncedValue(searchInput.trim());

  useEffect(() => {
    const controller = new AbortController();
    getGenres({ signal: controller.signal })
      .then((data) => setGenres(data.genres || []))
      .catch((error) => {
        if (error.name !== "AbortError") console.error("Unable to load genres", error);
      });

    return () => controller.abort();
  }, []);

  const getPage = useCallback((page, options) => {
    if (debouncedSearch) return searchMovies(debouncedSearch, page, options);
    if (selectedGenre) return getMoviesByGenre(selectedGenre, page, options);
    return catalogueCategories[category].getMovies(page, options);
  }, [category, debouncedSearch, selectedGenre]);

  const collection = useInfiniteMovies({
    getPage,
    queryKey: `${category}:${selectedGenre}:${debouncedSearch}`,
  });

  const resultsTitle = debouncedSearch
    ? `Search results for “${debouncedSearch}”`
    : selectedGenre
      ? `${genres.find((genre) => String(genre.id) === selectedGenre)?.name || "Genre"} movies`
      : catalogueCategories[category].title;

  return (
    <div className="movies-page">
      <section className="movies-header">
        <p className="section-label">Explore our collection</p>
        <h1>{catalogueCategories[category].title}</h1>
        <p className="movies-description">
          Browse fresh TMDB results continuously, or search and filter to find a specific film.
        </p>
      </section>

      <section className="movie-controls" aria-label="Movie search and genre filter">
        <div className="movie-search">
          <span className="search-icon" aria-hidden="true">⌕</span>
          <input
            type="search"
            placeholder="Search titles…"
            value={searchInput}
            onChange={(event) => {
              setSearchInput(event.target.value);
              setSelectedGenre("");
            }}
            aria-label="Search movies by title"
          />
        </div>

        <div className="genre-filter">
          <select
            value={selectedGenre}
            onChange={(event) => {
              setSelectedGenre(event.target.value);
              setSearchInput("");
            }}
            aria-label="Filter by genre"
          >
            <option value="">All genres</option>
            {genres.map((genre) => <option key={genre.id} value={genre.id}>{genre.name}</option>)}
          </select>
        </div>
      </section>

      <section className="movie-results-header">
        <div>
          <h2>{resultsTitle}</h2>
          <p>New pages load automatically as you scroll.</p>
        </div>
        <button type="button" className="refresh-button" onClick={collection.retry}>↻ Refresh</button>
      </section>

      <InfiniteMovieGrid collection={collection} />
    </div>
  );
}

export default Movies;
