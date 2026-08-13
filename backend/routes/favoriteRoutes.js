const express = require("express");
const {
  addFavorite,
  getFavorites,
  removeFavorite,
} = require("../controllers/favoriteController");
const { protect } = require("../middleware/authMiddleware");
const { requireDatabase } = require("../middleware/databaseMiddleware");

const router = express.Router();

router.use(requireDatabase, protect);
router.route("/").get(getFavorites).post(addFavorite);
router.delete("/:movieId", removeFavorite);

module.exports = router;
