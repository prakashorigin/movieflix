import { useEffect, useState } from "react";

import { MovieContext } from "./MovieContextValue";

function readSavedMovies(key) {
  try {
    const savedMovies = localStorage.getItem(key);
    const parsedMovies = savedMovies ? JSON.parse(savedMovies) : [];

    return Array.isArray(parsedMovies) ? parsedMovies : [];
  } catch {
    return [];
  }
}

export function MovieProvider({ children }) {
  // =========================
  // FAVORITES
  // =========================

  const [favorites, setFavorites] = useState(() => {
    return readSavedMovies("movieFavorites");
  });

  // =========================
  // WATCHLIST
  // =========================

  const [watchlist, setWatchlist] = useState(() => {
    return readSavedMovies("movieWatchlist");
  });

  // =========================
  // SAVE FAVORITES
  // =========================

  useEffect(() => {
    localStorage.setItem("movieFavorites", JSON.stringify(favorites));
  }, [favorites]);

  // =========================
  // SAVE WATCHLIST
  // =========================

  useEffect(() => {
    localStorage.setItem("movieWatchlist", JSON.stringify(watchlist));
  }, [watchlist]);

  // =========================
  // TOGGLE FAVORITE
  // =========================

  const toggleFavorite = (movie) => {
    setFavorites((currentFavorites) => {
      const exists = currentFavorites.some((item) => item.id === movie.id);

      if (exists) {
        return currentFavorites.filter((item) => item.id !== movie.id);
      }

      return [...currentFavorites, movie];
    });
  };

  // =========================
  // TOGGLE WATCHLIST
  // =========================

  const toggleWatchlist = (movie) => {
    setWatchlist((currentWatchlist) => {
      const exists = currentWatchlist.some((item) => item.id === movie.id);

      if (exists) {
        return currentWatchlist.filter((item) => item.id !== movie.id);
      }

      return [...currentWatchlist, movie];
    });
  };

  // =========================
  // CHECK FAVORITE
  // =========================

  const isFavorite = (movieId) => {
    return favorites.some((movie) => movie.id === movieId);
  };

  // =========================
  // CHECK WATCHLIST
  // =========================

  const isInWatchlist = (movieId) => {
    return watchlist.some((movie) => movie.id === movieId);
  };

  return (
    <MovieContext.Provider
      value={{
        favorites,
        watchlist,

        toggleFavorite,
        toggleWatchlist,

        isFavorite,
        isInWatchlist,
      }}
    >
      {children}
    </MovieContext.Provider>
  );
}
