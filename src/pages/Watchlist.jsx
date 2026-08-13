import MovieGrid from "../components/MovieGrid";

import { useMovieContext } from "../hooks/useMovieContext";

function Watchlist() {
  const { watchlist } = useMovieContext();

  return (
    <section className="page-container">
      <div className="page-header">
        <p className="section-label">Your Collection</p>

        <h1>My Watchlist</h1>

        <p>Movies you want to watch later are saved here.</p>
      </div>

      {watchlist.length > 0 ? (
        <MovieGrid movies={watchlist} />
      ) : (
        <div className="empty-state">
          <div className="empty-icon" aria-hidden="true">＋</div>

          <h2>Your Watchlist is Empty</h2>

          <p>Add a movie from its card or details page to save it for later.</p>
        </div>
      )}
    </section>
  );
}

export default Watchlist;
