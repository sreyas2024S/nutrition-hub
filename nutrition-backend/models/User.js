const mongoose = require("mongoose");

const FoodSchema = new mongoose.Schema({
  name: String,
  quantity: Number,
  calories: Number,
  protein: Number,
  fat: Number,
  carbs: Number,
  date: { type: String }, // optional: "YYYY-MM-DD"
});

const UserSchema = new mongoose.Schema({
  googleId: { type: String, required: true, unique: true },
  email: String,
  name: String,
  picture: String,
  goals: {
    calories: Number,
    protein: Number,
    fat: Number,
    carbs: Number,
  },
  log: [FoodSchema], // user-specific food log
});

module.exports = mongoose.model("User", UserSchema);
