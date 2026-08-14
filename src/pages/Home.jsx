import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  getNowPlayingMovies,
  getPopularMovies,
  getTopRatedMovies,
  getUpcomingMovies,
} from "../services/movieApi";

import Hero from "../components/Hero";
import MovieGrid from "../components/MovieGrid";

// ======================================
// MOVIE SECTION COMPONENT
// ======================================

function MovieSection({ eyebrow, title, movies, link = "/movies" }) {
  return (
    <section className="movie-section">
      <div className="section-header">
        <div>
          <p className="section-label">{eyebrow}</p>

          <h2>{title}</h2>
        </div>

        <Link to={link} className="text-link">
          View all <span aria-hidden="true">→</span>
        </Link>
      </div>

      <MovieGrid movies={movies.slice(0, 6)} />
    </section>
  );
}

// ======================================
// HOME PAGE
// ======================================

function Home() {
  const [popularMovies, setPopularMovies] = useState([]);

  const [topRatedMovies, setTopRatedMovies] = useState([]);

  const [nowPlayingMovies, setNowPlayingMovies] = useState([]);

  const [upcomingMovies, setUpcomingMovies] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  // ======================================
  // LOAD ALL MOVIES
  // ======================================

  const loadMovies = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [popular, topRated, nowPlaying, upcoming] = await Promise.all([
        getPopularMovies(),
        getTopRatedMovies(),
        getNowPlayingMovies(),
        getUpcomingMovies(),
      ]);

      setPopularMovies(popular.results || []);

      setTopRatedMovies(topRated.results || []);

      setNowPlayingMovies(nowPlaying.results || []);

      setUpcomingMovies(upcoming.results || []);
    } catch (requestError) {
      console.error("Movie API error:", requestError);

      setError(requestError.message || "Unable to load movies right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  // ======================================
  // LOAD MOVIES ON PAGE LOAD
  // ======================================

  useEffect(() => {
    loadMovies();
  }, [loadMovies]);

  // ======================================
  // LOADING SCREEN
  // ======================================

  if (loading) {
    return (
      <div className="page-status" aria-live="polite">
        <div className="loading-spinner" />

        <h1>Loading MovieFlix…</h1>

        <p>Finding new releases and crowd favorites.</p>
      </div>
    );
  }

  // ======================================
  // ERROR SCREEN
  // ======================================

  if (error) {
    return (
      <div className="page-status page-status-error" role="alert">
        <span className="status-icon" aria-hidden="true">
          ⚠
        </span>

        <h1>We couldn’t load the movies</h1>

        <p>{error}</p>

        <button
          className="button button-primary"
          type="button"
          onClick={loadMovies}
        >
          Try again
        </button>
      </div>
    );
  }

  // ======================================
  // HOME PAGE
  // ======================================

  return (
    <div className="home">
      {/* ==================================
          HERO SLIDER
      ================================== */}

      <Hero movies={popularMovies} />

      {/* ==================================
          POPULAR MOVIES
      ================================== */}

      <MovieSection
        eyebrow="Popular right now"
        title="Trending movies"
        movies={popularMovies}
      />

      {/* ==================================
          TOP RATED
      ================================== */}

      <MovieSection
        eyebrow="Critics’ picks"
        title="Top rated"
        movies={topRatedMovies}
      />

      {/* ==================================
          NOW PLAYING
      ================================== */}

      <MovieSection
        eyebrow="Fresh in cinemas"
        title="Now playing"
        movies={nowPlayingMovies}
      />

      {/* ==================================
          UPCOMING
      ================================== */}

      <MovieSection
        eyebrow="Coming soon"
        title="New and upcoming"
        movies={upcomingMovies}
      />

      {/* ==================================
          GENRES
      ================================== */}

      <section className="genre-section">
        <div className="section-header">
          <div>
            <p className="section-label">Find your next favorite</p>

            <h2>Browse by genre</h2>
          </div>

          <Link to="/movies" className="text-link">
            Explore all <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="genre-grid">
          <Link to="/movies?genre=28">
            <span>💥</span>
            Action
          </Link>

          <Link to="/movies?genre=35">
            <span>😄</span>
            Comedy
          </Link>

          <Link to="/movies?genre=878">
            <span>🚀</span>
            Science fiction
          </Link>

          <Link to="/movies?genre=27">
            <span>👁</span>
            Horror
          </Link>

          <Link to="/movies?genre=10749">
            <span>♥</span>
            Romance
          </Link>

          <Link to="/movies?genre=16">
            <span>✦</span>
            Animation
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Home;
