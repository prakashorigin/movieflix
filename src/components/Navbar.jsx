import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

import { useMovieContext } from "../hooks/useMovieContext";

function Navbar() {
  const { favorites, watchlist } = useMovieContext();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="navbar">
      <div className="navbar-container">
        {/* LOGO */}

        <Link to="/" className="logo" aria-label="MovieFlix home">
          <img src="/movieflix-logo.png" alt="MovieFlix Movies" className="brand-logo-image" />
          <span className="brand-logo-name">MovieFlix</span>
        </Link>

        {/* NAVIGATION */}

        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span aria-hidden="true">{menuOpen ? "×" : "☰"}</span>
        </button>

        <nav className={`nav-links ${menuOpen ? "is-open" : ""}`}>
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`} onClick={() => setMenuOpen(false)}>
            Home
          </NavLink>

          <NavLink to="/movies" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`} onClick={() => setMenuOpen(false)}>
            Movies
          </NavLink>

          <NavLink to="/discover" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`} onClick={() => setMenuOpen(false)}>
            Discover
          </NavLink>

          <NavLink to="/search" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`} onClick={() => setMenuOpen(false)}>
            Search
          </NavLink>

          <NavLink to="/favorites" className={({ isActive }) => `nav-link nav-count-link ${isActive ? "active" : ""}`} onClick={() => setMenuOpen(false)}>
            Favorites
            {favorites.length > 0 && (
              <span className="nav-count">{favorites.length}</span>
            )}
          </NavLink>

          <NavLink to="/watchlist" className={({ isActive }) => `nav-link nav-count-link ${isActive ? "active" : ""}`} onClick={() => setMenuOpen(false)}>
            Watchlist
            {watchlist.length > 0 && (
              <span className="nav-count">{watchlist.length}</span>
            )}
          </NavLink>
        </nav>

        {/* ACTIONS */}

        <div className="nav-actions">
          <Link
            to="/search"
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
