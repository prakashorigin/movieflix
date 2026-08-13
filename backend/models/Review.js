const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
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
      index: true,
    },
    rating: {
      type: Number,
      required: [true, "A rating is required"],
      min: [1, "Rating must be at least 1"],
      max: [10, "Rating cannot be greater than 10"],
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [2000, "Review cannot exceed 2000 characters"],
      default: "",
    },
  },
  { timestamps: true },
);

reviewSchema.index({ user: 1, movieId: 1 }, { unique: true });

module.exports = mongoose.model("Review", reviewSchema);
