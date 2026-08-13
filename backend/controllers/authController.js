const User = require("../models/User");
const generateToken = require("../utils/generateToken");

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

async function register(req, res) {
  const { name, email, password } = req.body;

  if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string") {
    res.status(400);
    throw new Error("name, email, and password are required");
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    res.status(409);
    throw new Error("An account already exists for this email address");
  }

  const user = await User.create({ name, email: normalizedEmail, password });

  res.status(201).json({
    user: publicUser(user),
    token: generateToken(user._id),
  });
}

async function login(req, res) {
  const { email, password } = req.body;

  if (typeof email !== "string" || typeof password !== "string") {
    res.status(400);
    throw new Error("email and password are required");
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  res.json({
    user: publicUser(user),
    token: generateToken(user._id),
  });
}

function getCurrentUser(req, res) {
  res.json({ user: publicUser(req.user) });
}

module.exports = { register, login, getCurrentUser };
