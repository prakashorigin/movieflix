const express = require("express");
const {
  createReview,
  deleteReview,
  getReviews,
  updateReview,
} = require("../controllers/reviewController");
const { protect } = require("../middleware/authMiddleware");
const { requireDatabase } = require("../middleware/databaseMiddleware");

const router = express.Router();

router.use(requireDatabase);
router.get("/:movieId", getReviews);
router.post("/:movieId", protect, createReview);
router.put("/:movieId", protect, updateReview);
router.delete("/:movieId", protect, deleteReview);

module.exports = router;
