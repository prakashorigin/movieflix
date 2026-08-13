const mongoose = require("mongoose");

function requireDatabase(req, res, next) {
  if (mongoose.connection.readyState === 1) {
    return next();
  }

  res.status(503);
  return next(
    new Error("Saved lists, accounts, and reviews are temporarily unavailable while the database reconnects"),
  );
}

module.exports = { requireDatabase };
