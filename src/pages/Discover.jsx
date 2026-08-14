import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import InfiniteMovieGrid from "../components/InfiniteMovieGrid";
import { discoverMovies, getGenres } from "../services/movieApi";
import { useInfiniteMovies } from "../hooks/useInfiniteMovies";

const sortOptions = [
  ["popularity.desc", "Popularity"],
  ["vote_average.desc", "Rating"],
  ["primary_release_date.desc", "Release date"],
  ["revenue.desc", "Revenue"],
  ["vote_count.desc", "Vote count"],
];

const languageOptions = [
  ["", "Any language"],
  ["en", "English"],
  ["es", "Spanish"],
  ["fr", "French"],
  ["hi", "Hindi"],
  ["ja", "Japanese"],
  ["ko", "Korean"],
];

const regionOptions = [
  ["", "Any region"],
  ["US", "United States"],
  ["GB", "United Kingdom"],
  ["IN", "India"],
  ["NP", "Nepal"],
  ["JP", "Japan"],
  ["KR", "South Korea"],
];

function Discover() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [genres, setGenres] = useState([]);
  const filterKey = searchParams.toString();
  const genre = searchParams.get("genre") || "";
  const year = searchParams.get("year") || "";
  const rating = searchParams.get("rating") || "";
  const language = searchParams.get("language") || "";
  const region = searchParams.get("region") || "";
  const sortBy = searchParams.get("sortBy") || "popularity.desc";
  const filters = useMemo(() => ({
    genre,
    year,
    rating,
    language,
    region,
    sortBy,
  }), [genre, language, rating, region, sortBy, year]);

  useEffect(() => {
    const controller = new AbortController();
    getGenres({ signal: controller.signal })
      .then((data) => setGenres(data.genres || []))
      .catch((error) => {
        if (error.name !== "AbortError") console.error("Unable to load genres", error);
      });
    return () => controller.abort();
  }, []);

  const getPage = useCallback((page, options) => discoverMovies(filters, page, options), [filters]);
  const collection = useInfiniteMovies({ getPage, queryKey: filterKey });
  const years = Array.from({ length: 100 }, (_, index) => new Date().getFullYear() - index);

  function updateFilter(name, value) {
    const nextParams = new URLSearchParams(searchParams);
    if (value) nextParams.set(name, value);
    else nextParams.delete(name);
    setSearchParams(nextParams);
  }

  function resetFilters() {
    setSearchParams({ sortBy: "popularity.desc" });
  }

  return (
    <div className="movies-page discover-page">
      <section className="movies-header">
        <p className="section-label">Tailor the catalogue</p>
        <h1>Discover movies</h1>
        <p className="movies-description">Every filter is sent to TMDB, so results are current and shareable.</p>
      </section>

      <section className="discover-filters" aria-label="Discover movie filters">
        <label>
          Genre
          <select value={filters.genre} onChange={(event) => updateFilter("genre", event.target.value)}>
            <option value="">Any genre</option>
            {genres.map((genre) => <option key={genre.id} value={genre.id}>{genre.name}</option>)}
          </select>
        </label>
        <label>
          Sort by
          <select value={filters.sortBy} onChange={(event) => updateFilter("sortBy", event.target.value)}>
            {sortOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label>
          Release year
          <select value={filters.year} onChange={(event) => updateFilter("year", event.target.value)}>
            <option value="">Any year</option>
            {years.map((year) => <option key={year} value={year}>{year}</option>)}
          </select>
        </label>
        <label>
          Minimum rating
          <select value={filters.rating} onChange={(event) => updateFilter("rating", event.target.value)}>
            <option value="">Any rating</option>
            {[5, 6, 7, 8, 9].map((rating) => <option key={rating} value={rating}>{rating}+ / 10</option>)}
          </select>
        </label>
        <label>
          Original language
          <select value={filters.language} onChange={(event) => updateFilter("language", event.target.value)}>
            {languageOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label>
          Region
          <select value={filters.region} onChange={(event) => updateFilter("region", event.target.value)}>
            {regionOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <button type="button" className="filter-reset" onClick={resetFilters}>Reset filters</button>
      </section>

      <section className="movie-results-header">
        <div>
          <h2>Discover results</h2>
          <p>Adult content is always excluded.</p>
        </div>
        <button type="button" className="refresh-button" onClick={collection.retry}>↻ Refresh</button>
      </section>

      <InfiniteMovieGrid collection={collection} />
    </div>
  );
}

export default Discover;
