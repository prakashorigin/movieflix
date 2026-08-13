const express = require("express");
const {
  discoverMovies,
  getGenres,
  getMovieCredits,
  getMovieDetails,
  getMovieVideos,
  getNowPlayingMovies,
  getPopularMovies,
  getTopRatedMovies,
  getUpcomingMovies,
  searchMovies,
} = require("../controllers/movieController");

const router = express.Router();

router.get("/popular", getPopularMovies);
router.get("/top-rated", getTopRatedMovies);
router.get("/now-playing", getNowPlayingMovies);
router.get("/upcoming", getUpcomingMovies);
router.get("/search", searchMovies);
router.get("/discover", discoverMovies);
router.get("/genres", getGenres);
router.get("/:movieId/credits", getMovieCredits);
router.get("/:movieId/videos", getMovieVideos);
router.get("/:movieId", getMovieDetails);

module.exports = router;
