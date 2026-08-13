import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  getPopularMovies,
  searchMovies,
  getMoviesByGenre,
  getGenres,
} from "../services/movieApi";

import MovieGrid from "../components/MovieGrid";

function Movies() {
  const [urlSearchParams] = useSearchParams();
  // ======================================
  // MOVIES
  // ======================================

  const [movies, setMovies] = useState([]);

  // ======================================
  // GENRES
  // ======================================

  const [genres, setGenres] = useState([]);

  // ======================================
  // SEARCH
  // ======================================

  const [searchQuery, setSearchQuery] = useState("");

  // ======================================
  // SELECTED GENRE
  // ======================================

  const [selectedGenre, setSelectedGenre] = useState(
    () => urlSearchParams.get("genre") || "",
  );

  // ======================================
  // PAGE
  // ======================================

  const [page, setPage] = useState(1);

  // ======================================
  // TOTAL PAGES
  // ======================================

  const [totalPages, setTotalPages] = useState(1);

  // ======================================
  // LOADING
  // ======================================

  const [loading, setLoading] = useState(true);

  // ======================================
  // ERROR
  // ======================================

  const [error, setError] = useState("");

  const [retryKey, setRetryKey] = useState(0);

  // ======================================
  // LOAD GENRES
  // ======================================

  useEffect(() => {
    async function loadGenres() {
      try {
        const data = await getGenres();

        setGenres(data.genres || []);
      } catch (error) {
        console.error("Genre error:", error);
      }
    }

    loadGenres();
  }, []);

  // ======================================
  // LOAD MOVIES
  // ======================================

  useEffect(() => {
    async function loadMovies() {
      try {
        setLoading(true);

        setError("");

        let data;

        // ===============================
        // SEARCH
        // ===============================

        if (searchQuery.trim()) {
          data = await searchMovies(searchQuery, page);
        }

        // ===============================
        // GENRE
        // ===============================
        else if (selectedGenre) {
          data = await getMoviesByGenre(selectedGenre, page);
        }

        // ===============================
        // POPULAR
        // ===============================
        else {
          data = await getPopularMovies(page);
        }

        setMovies(data.results || []);

        setTotalPages(data.total_pages || 1);
      } catch (error) {
        console.error("Movie loading error:", error);

        setError(error.message || "Unable to load movies.");
      } finally {
        setLoading(false);
      }
    }

    loadMovies();
  }, [searchQuery, selectedGenre, page, retryKey]);

  // ======================================
  // SEARCH HANDLER
  // ======================================

  function handleSearch(event) {
    const value = event.target.value;

    setSearchQuery(value);

    setSelectedGenre("");

    setPage(1);
  }

  // ======================================
  // GENRE HANDLER
  // ======================================

  function handleGenreChange(event) {
    const value = event.target.value;

    setSelectedGenre(value);

    setSearchQuery("");

    setPage(1);
  }

  // ======================================
  // PREVIOUS PAGE
  // ======================================

  function handlePreviousPage() {
    if (page > 1) {
      setPage(page - 1);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  }

  // ======================================
  // NEXT PAGE
  // ======================================

  function handleNextPage() {
    if (page < totalPages) {
      setPage(page + 1);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  }

  return (
    <div className="movies-page">
      {/* ==================================
          PAGE HEADER
      ================================== */}

      <section className="movies-header">
        <p className="section-label">Explore Our Collection</p>

        <h1>Movies</h1>

        <p className="movies-description">
          Discover popular movies, search for your favorites, and explore movies
          by genre.
        </p>
      </section>

      {/* ==================================
          SEARCH + FILTER
      ================================== */}

      <section className="movie-controls">
        {/* SEARCH */}

        <div className="movie-search">
          <span className="search-icon">🔍</span>

          <input
            type="text"
            placeholder="Search titles…"
            value={searchQuery}
            onChange={handleSearch}
            aria-label="Search movies by title"
          />
        </div>

        {/* GENRE */}

        <div className="genre-filter">
          <select value={selectedGenre} onChange={handleGenreChange} aria-label="Filter by genre">
            <option value="">All Genres</option>

            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* ==================================
          RESULT INFORMATION
      ================================== */}

      <section className="movie-results-header">
        <div>
          <h2>
            {searchQuery
              ? `Search results for "${searchQuery}"`
              : selectedGenre
                ? "Movies by Genre"
                : "Popular Movies"}
          </h2>

          <p>
            Page {page} of {totalPages}
          </p>
        </div>
      </section>

      {/* ==================================
          LOADING
      ================================== */}

      {loading && (
        <div className="loading-screen">
          <div className="loading-spinner"></div>

          <h2>Loading movies...</h2>

          <p>Please wait</p>
        </div>
      )}

      {/* ==================================
          ERROR
      ================================== */}

      {!loading && error && (
        <div className="error-screen">
          <div className="error-icon">⚠️</div>

          <h2>Something went wrong</h2>

          <p>{error}</p>

          <button className="button button-primary" type="button" onClick={() => setRetryKey((key) => key + 1)}>
            Try again
          </button>
        </div>
      )}

      {/* ==================================
          NO RESULTS
      ================================== */}

      {!loading && !error && movies.length === 0 && (
        <div className="no-results">
          <div>🎬</div>

          <h2>No movies found</h2>

          <p>Try another search or genre.</p>
        </div>
      )}

      {/* ==================================
          MOVIE GRID
      ================================== */}

      {!loading && !error && movies.length > 0 && <MovieGrid movies={movies} />}

      {/* ==================================
          PAGINATION
      ================================== */}

      {!loading && !error && movies.length > 0 && (
        <div className="pagination">
          <button onClick={handlePreviousPage} disabled={page === 1}>
            ← Previous
          </button>

          <span>
            Page <strong>{page}</strong> of <strong>{totalPages}</strong>
          </span>

          <button onClick={handleNextPage} disabled={page >= totalPages}>
            Next →
          </button>
        </div>
      )}
    </div>
  );
}

export default Movies;
