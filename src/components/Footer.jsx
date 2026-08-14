import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        {/* BRAND */}

        <div className="footer-brand">
          <Link to="/" className="footer-logo" aria-label="MovieFlix home">
            <img src="/movieflix-logo.png" alt="MovieFlix Movies" className="brand-logo-image" />
            <span className="brand-logo-name">MovieFlix</span>
          </Link>

          <p>
            Discover movies, explore new stories, and find something great to
            watch.
          </p>

          <p className="tmdb-attribution">
            Data and images from <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">TMDB</a>.
            This product uses the TMDB API but is not endorsed or certified by TMDB.
          </p>
        </div>

        {/* LINKS */}

        <div className="footer-links">
          <div>
            <h3>Explore</h3>

            <Link to="/">Home</Link>

            <Link to="/movies">Movies</Link>

            <Link to="/discover">Discover</Link>

            <Link to="/search">Search</Link>
          </div>

          <div>
            <h3>Library</h3>

            <Link to="/favorites">Favorites</Link>

            <Link to="/watchlist">Watchlist</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
