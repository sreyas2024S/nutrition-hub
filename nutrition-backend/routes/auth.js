const express = require("express");
const router = express.Router();
const User = require("../models/User");

// 1. Google login route (already there)
router.post("/google-auth", async (req, res) => {
  const { googleId, email, name, picture } = req.body;
  try {
    let user = await User.findOne({ googleId });
    if (!user) {
      user = new User({ googleId, email, name, picture, goals: {}, log: [] });
      await user.save();
    }
    // TODO: replace with a real JWT
    const token = "dummy-token";
    res.json({ token, user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Authentication failed" });
  }
});

// 2️⃣ Fetch a user’s log
router.get("/user/log/:googleId", async (req, res) => {
  const user = await User.findOne({ googleId: req.params.googleId });
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(user.log);
});

// 3️⃣ Add an entry
router.post("/user/log", async (req, res) => {
  const { googleId, food } = req.body;
  const user = await User.findOne({ googleId });
  if (!user) return res.status(404).json({ error: "User not found" });
  user.log.push(food);
  await user.save();
  res.json(user.log);
});

// 4️⃣ Remove an entry by index
router.delete("/user/log/:googleId/:index", async (req, res) => {
  const { googleId, index } = req.params;
  const user = await User.findOne({ googleId });
  if (!user) return res.status(404).json({ error: "User not found" });
  user.log.splice(Number(index), 1);
  await user.save();
  res.json(user.log);
});

module.exports = router;
