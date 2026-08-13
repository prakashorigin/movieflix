const Watchlist = require("../models/Watchlist");
const { normalizeMoviePayload, toMovieId } = require("../utils/moviePayload");

const validStatuses = new Set(["plan_to_watch", "watching", "watched"]);

async function getWatchlist(req, res) {
  const watchlist = await Watchlist.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ watchlist });
}

async function addToWatchlist(req, res) {
  const movie = normalizeMoviePayload(req.body);
  const status = req.body.status || "plan_to_watch";

  if (!validStatuses.has(status)) {
    res.status(400);
    throw new Error("status must be plan_to_watch, watching, or watched");
  }

  const existing = await Watchlist.findOne({ user: req.user._id, movieId: movie.movieId });

  if (existing) {
    return res.status(200).json({ watchlistItem: existing, message: "Movie is already in your watchlist" });
  }

  const watchlistItem = await Watchlist.create({ user: req.user._id, ...movie, status });
  return res.status(201).json({ watchlistItem });
}

async function updateWatchlistStatus(req, res) {
  const movieId = toMovieId(req.params.movieId);
  const { status } = req.body;

  if (!validStatuses.has(status)) {
    res.status(400);
    throw new Error("status must be plan_to_watch, watching, or watched");
  }

  const watchlistItem = await Watchlist.findOneAndUpdate(
    { user: req.user._id, movieId },
    { status },
    { new: true, runValidators: true },
  );

  if (!watchlistItem) {
    res.status(404);
    throw new Error("Watchlist movie not found");
  }

  res.json({ watchlistItem });
}

async function removeFromWatchlist(req, res) {
  const movieId = toMovieId(req.params.movieId);
  const watchlistItem = await Watchlist.findOneAndDelete({ user: req.user._id, movieId });

  if (!watchlistItem) {
    res.status(404);
    throw new Error("Watchlist movie not found");
  }

  res.json({ message: "Movie removed from watchlist", movieId });
}

module.exports = {
  getWatchlist,
  addToWatchlist,
  updateWatchlistStatus,
  removeFromWatchlist,
};
