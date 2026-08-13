import MovieGrid from "../components/MovieGrid";

import { useMovieContext } from "../hooks/useMovieContext";

function Favorites() {
  const { favorites } = useMovieContext();

  return (
    <section className="page-container">
      <div className="page-header">
        <p className="section-label">Your Collection</p>

        <h1>Favorite Movies</h1>

        <p>Your favorite movies are saved here.</p>
      </div>

      {favorites.length > 0 ? (
        <MovieGrid movies={favorites} />
      ) : (
        <div className="empty-state">
          <div className="empty-icon" aria-hidden="true">♡</div>

          <h2>No Favorites Yet</h2>

          <p>Use the heart on any movie to keep it in your personal collection.</p>
        </div>
      )}
    </section>
  );
}

export default Favorites;
