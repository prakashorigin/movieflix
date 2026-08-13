const mongoose = require("mongoose");

const watchlistSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    movieId: {
      type: Number,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    posterPath: String,
    backdropPath: String,
    releaseDate: String,
    voteAverage: Number,
    overview: {
      type: String,
      maxlength: 5000,
    },
    status: {
      type: String,
      enum: ["plan_to_watch", "watching", "watched"],
      default: "plan_to_watch",
    },
  },
  { timestamps: true },
);

watchlistSchema.index({ user: 1, movieId: 1 }, { unique: true });

module.exports = mongoose.model("Watchlist", watchlistSchema);
