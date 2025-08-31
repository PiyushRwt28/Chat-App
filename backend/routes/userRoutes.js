const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const User = require("../models/Users");

// GET all users except logged-in user
router.get("/", auth, async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.user.id } }).select("name email");
    res.json(users);
  } catch (err) {
    console.error("Get users error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
