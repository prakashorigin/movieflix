const express = require("express");
const {
  addToWatchlist,
  getWatchlist,
  removeFromWatchlist,
  updateWatchlistStatus,
} = require("../controllers/watchlistController");
const { protect } = require("../middleware/authMiddleware");
const { requireDatabase } = require("../middleware/databaseMiddleware");

const router = express.Router();

router.use(requireDatabase, protect);
router.route("/").get(getWatchlist).post(addToWatchlist);
router.route("/:movieId").patch(updateWatchlistStatus).delete(removeFromWatchlist);

module.exports = router;
