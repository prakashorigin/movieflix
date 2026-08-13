const express = require("express");
const { getCurrentUser, login, register } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const { requireDatabase } = require("../middleware/databaseMiddleware");

const router = express.Router();

router.use(requireDatabase);
router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, getCurrentUser);

module.exports = router;
