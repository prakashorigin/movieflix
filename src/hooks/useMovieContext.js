import { useContext } from "react";

import { MovieContext } from "../context/MovieContextValue";

export function useMovieContext() {
  const context = useContext(MovieContext);

  if (!context) {
    throw new Error("useMovieContext must be used inside MovieProvider.");
  }

  return context;
}
