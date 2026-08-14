import { useCallback } from "react";
import { Link } from "react-router-dom";

import {
  getNowPlayingMovies,
  getPopularMovies,
  getTopRatedMovies,
  getUpcomingMovies,
} from "../services/movieApi";
import { useInfiniteMovies } from "../hooks/useInfiniteMovies";
import Hero from "../components/Hero";
import MovieSlider from "../components/MovieSlider";

function Home() {
  const fetchPopular = useCallback((page, options) => getPopularMovies(page, options), []);
  const fetchTopRated = useCallback((page, options) => getTopRatedMovies(page, options), []);
  const fetchNowPlaying = useCallback((page, options) => getNowPlayingMovies(page, options), []);
  const fetchUpcoming = useCallback((page, options) => getUpcomingMovies(page, options), []);

  const popular = useInfiniteMovies({ getPage: fetchPopular, queryKey: "popular" });
  const topRated = useInfiniteMovies({ getPage: fetchTopRated, queryKey: "top-rated" });
  const nowPlaying = useInfiniteMovies({ getPage: fetchNowPlaying, queryKey: "now-playing" });
  const upcoming = useInfiniteMovies({ getPage: fetchUpcoming, queryKey: "upcoming" });

  return (
    <div className="home">
      <Hero movies={popular.movies} loading={popular.loading} />

      <div className="home-refresh">
        <p>Updated from TMDB whenever you browse.</p>
        <button
          className="refresh-button"
          type="button"
          onClick={() => [popular, topRated, nowPlaying, upcoming].forEach((collection) => collection.retry())}
        >
          ↻ Refresh catalogue
        </button>
      </div>

      <MovieSlider
        eyebrow="Popular right now"
        title="Trending movies"
        link="/popular"
        collection={popular}
      />

      <MovieSlider
        eyebrow="Critics’ picks"
        title="Top rated"
        link="/top-rated"
        collection={topRated}
      />

      <MovieSlider
        eyebrow="Fresh in cinemas"
        title="Now playing"
        link="/now-playing"
        collection={nowPlaying}
      />

      <MovieSlider
        eyebrow="Coming soon"
        title="New and upcoming"
        link="/upcoming"
        collection={upcoming}
      />

      <section className="genre-section">
        <div className="section-header">
          <div>
            <p className="section-label">Find your next favorite</p>
            <h2>Browse by genre</h2>
          </div>
          <Link to="/discover" className="text-link">Explore all <span aria-hidden="true">→</span></Link>
        </div>

        <div className="genre-grid">
          <Link to="/genre/28"><span>💥</span>Action</Link>
          <Link to="/genre/35"><span>😄</span>Comedy</Link>
          <Link to="/genre/878"><span>🚀</span>Science fiction</Link>
          <Link to="/genre/27"><span>👁</span>Horror</Link>
          <Link to="/genre/10749"><span>♥</span>Romance</Link>
          <Link to="/genre/16"><span>✦</span>Animation</Link>
        </div>
      </section>
    </div>
  );
}

export default Home;
