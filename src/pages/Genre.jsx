import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import InfiniteMovieGrid from "../components/InfiniteMovieGrid";
import { getGenres, getMoviesByGenre } from "../services/movieApi";
import { useInfiniteMovies } from "../hooks/useInfiniteMovies";

function Genre() {
  const { genreId } = useParams();
  const [genreName, setGenreName] = useState("Genre");
  const getPage = useCallback((page, options) => getMoviesByGenre(genreId, page, options), [genreId]);
  const collection = useInfiniteMovies({ getPage, queryKey: genreId, enabled: Boolean(genreId) });

  useEffect(() => {
    const controller = new AbortController();
    getGenres({ signal: controller.signal })
      .then((data) => {
        const genre = (data.genres || []).find((item) => String(item.id) === genreId);
        setGenreName(genre?.name || "Genre");
      })
      .catch(() => setGenreName("Genre"));
    return () => controller.abort();
  }, [genreId]);

  return (
    <div className="movies-page">
      <section className="movies-header">
        <p className="section-label">Genre collection</p>
        <h1>{genreName} movies</h1>
        <p className="movies-description">Explore every available TMDB result in this genre.</p>
      </section>

      <section className="movie-results-header">
        <div>
          <h2>{genreName}</h2>
          <p>Keep scrolling to load more.</p>
        </div>
        <Link to="/discover" className="text-link">Change filters <span aria-hidden="true">→</span></Link>
      </section>

      <InfiniteMovieGrid collection={collection} />
    </div>
  );
}

export default Genre;
