const jwt = require("jsonwebtoken");
const User = require("../models/User");

async function protect(req, res, next) {
  const authorization = req.headers.authorization || "";
  const [scheme, token] = authorization.split(" ");

  if (scheme?.toLowerCase() !== "bearer" || !token) {
    res.status(401);
    return next(new Error("Authentication is required to access this resource"));
  }

  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is required. Add it to backend/.env before starting the API.");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      res.status(401);
      return next(new Error("The user for this token no longer exists"));
    }

    req.user = user;
    return next();
  } catch {
    res.status(401);
    return next(new Error("Invalid or expired authentication token"));
  }
}

module.exports = { protect };
