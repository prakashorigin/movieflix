const Review = require("../models/Review");
const { toMovieId } = require("../utils/moviePayload");

function parseReviewPayload(body = {}) {
  const rating = Number(body.rating);
  const comment = typeof body.comment === "string" ? body.comment.trim() : "";

  if (!Number.isFinite(rating) || rating < 1 || rating > 10) {
    const error = new Error("rating must be a number between 1 and 10");
    error.statusCode = 400;
    throw error;
  }

  if (comment.length > 2000) {
    const error = new Error("Review cannot exceed 2000 characters");
    error.statusCode = 400;
    throw error;
  }

  return { rating, comment };
}

async function getReviews(req, res) {
  const movieId = toMovieId(req.params.movieId);
  const [reviews, summary] = await Promise.all([
    Review.find({ movieId })
      .populate("user", "name")
      .sort({ createdAt: -1 }),
    Review.aggregate([
      { $match: { movieId } },
      { $group: { _id: null, count: { $sum: 1 }, averageRating: { $avg: "$rating" } } },
    ]),
  ]);

  const stats = summary[0] || { count: 0, averageRating: null };
  res.json({
    reviews,
    summary: {
      count: stats.count,
      averageRating: stats.averageRating === null ? null : Number(stats.averageRating.toFixed(1)),
    },
  });
}

async function createReview(req, res) {
  const movieId = toMovieId(req.params.movieId);
  const reviewData = parseReviewPayload(req.body);
  const existingReview = await Review.findOne({ user: req.user._id, movieId });

  if (existingReview) {
    res.status(409);
    throw new Error("You have already reviewed this movie. Update your existing review instead.");
  }

  const review = await Review.create({ user: req.user._id, movieId, ...reviewData });
  await review.populate("user", "name");
  res.status(201).json({ review });
}

async function updateReview(req, res) {
  const movieId = toMovieId(req.params.movieId);
  const reviewData = parseReviewPayload(req.body);
  const review = await Review.findOneAndUpdate(
    { user: req.user._id, movieId },
    reviewData,
    { new: true, runValidators: true },
  ).populate("user", "name");

  if (!review) {
    res.status(404);
    throw new Error("Review not found");
  }

  res.json({ review });
}

async function deleteReview(req, res) {
  const movieId = toMovieId(req.params.movieId);
  const review = await Review.findOneAndDelete({ user: req.user._id, movieId });

  if (!review) {
    res.status(404);
    throw new Error("Review not found");
  }

  res.json({ message: "Review deleted", movieId });
}

module.exports = { getReviews, createReview, updateReview, deleteReview };
