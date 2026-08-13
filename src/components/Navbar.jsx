import { Link, NavLink } from "react-router-dom";

import { useMovieContext } from "../hooks/useMovieContext";

function Navbar() {
  const { favorites, watchlist } = useMovieContext();

  return (
    <header className="navbar">
      <div className="navbar-container">
        {/* LOGO */}

        <Link to="/" className="logo" aria-label="MovieFlix home">
          <img src="/movieflix-logo.png" alt="MovieFlix Movies" className="brand-logo-image" />
          <span className="brand-logo-name">MovieFlix</span>
        </Link>

        {/* NAVIGATION */}

        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Home
          </NavLink>

          <NavLink to="/movies" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Movies
          </NavLink>

          <NavLink to="/favorites" className={({ isActive }) => `nav-link nav-count-link ${isActive ? "active" : ""}`}>
            Favorites
            {favorites.length > 0 && (
              <span className="nav-count">{favorites.length}</span>
            )}
          </NavLink>

          <NavLink to="/watchlist" className={({ isActive }) => `nav-link nav-count-link ${isActive ? "active" : ""}`}>
            Watchlist
            {watchlist.length > 0 && (
              <span className="nav-count">{watchlist.length}</span>
            )}
          </NavLink>
        </nav>

        {/* ACTIONS */}

        <div className="nav-actions">
          <Link
            to="/movies"
            className="search-button"
            aria-label="Search movies"
          >
            🔍
          </Link>

        </div>
      </div>
    </header>
  );
}

export default Navbar;
