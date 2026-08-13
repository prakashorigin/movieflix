const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env"), quiet: true });

// Supports an existing VITE_TMDB_TOKEN while it is migrated to the backend .env.
// New deployments should use TMDB_READ_ACCESS_TOKEN or TMDB_API_KEY in backend/.env.
if (!process.env.TMDB_READ_ACCESS_TOKEN && !process.env.TMDB_API_KEY) {
  require("dotenv").config({ path: path.join(__dirname, "..", ".env"), quiet: true });
}

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const favoriteRoutes = require("./routes/favoriteRoutes");
const movieRoutes = require("./routes/movieRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const watchlistRoutes = require("./routes/watchlistRoutes");
const { errorHandler, notFound } = require("./middleware/errorMiddleware");

const app = express();
const configuredOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable("x-powered-by");
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || configuredOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origin is not allowed by CORS"));
    },
  }),
);
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({
    status: connected ? "ok" : "degraded",
    database: connected ? "connected" : "disconnected",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/movies", movieRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/watchlist", watchlistRoutes);
app.use("/api/reviews", reviewRoutes);

app.use(notFound);
app.use(errorHandler);

function connectDatabaseWithRetry() {
  if (!process.env.MONGO_URI) {
    console.error("MongoDB is not configured; account features are unavailable.");
    return;
  }

  connectDB().catch((error) => {
    console.error(`MongoDB connection failed: ${error.message}`);
    setTimeout(connectDatabaseWithRetry, 30_000).unref();
  });
}

function startServer() {
  connectDatabaseWithRetry();
  const port = Number(process.env.PORT) || 6001;

  app.listen(port, () => {
    console.log(`MovieFlix API running on http://localhost:${port}`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
