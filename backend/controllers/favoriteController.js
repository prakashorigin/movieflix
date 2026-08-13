const Favorite = require("../models/Favorite");
const { normalizeMoviePayload, toMovieId } = require("../utils/moviePayload");

async function getFavorites(req, res) {
  const favorites = await Favorite.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ favorites });
}

async function addFavorite(req, res) {
  const movie = normalizeMoviePayload(req.body);
  const existing = await Favorite.findOne({ user: req.user._id, movieId: movie.movieId });

  if (existing) {
    return res.status(200).json({ favorite: existing, message: "Movie is already in favorites" });
  }

  const favorite = await Favorite.create({ user: req.user._id, ...movie });
  return res.status(201).json({ favorite });
}

async function removeFavorite(req, res) {
  const movieId = toMovieId(req.params.movieId);
  const favorite = await Favorite.findOneAndDelete({ user: req.user._id, movieId });

  if (!favorite) {
    res.status(404);
    throw new Error("Favorite movie not found");
  }

  res.json({ message: "Movie removed from favorites", movieId });
}

module.exports = { getFavorites, addFavorite, removeFavorite };
