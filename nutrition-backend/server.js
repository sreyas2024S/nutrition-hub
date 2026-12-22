const express = require("express");
const dotenv = require("dotenv");
dotenv.config();

const app = express();

// --- Custom CORS middleware (for development) ---
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*"); // Allow all origins for testing
  res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept"
  );
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

// --- Body Parsing Middleware ---
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- Test Route ---
app.get("/", (req, res) => {
  res.send("Nutrition backend running using Edamam API!");
});

/// Nutrition search route using Edamam API
app.post("/api/search", async (req, res) => {
  const { query } = req.body;

  if (!query) {
    return res.status(400).json({ error: "Query is required" });
  }

  try {
    const edamamUrl = new URL(
      "https://api.edamam.com/api/food-database/v2/parser"
    );
    edamamUrl.searchParams.append("ingr", query);
    edamamUrl.searchParams.append("app_id", process.env.NUTRITION_APP_ID);
    edamamUrl.searchParams.append("app_key", process.env.NUTRITION_API_KEY);

    console.log("Edamam URL:", edamamUrl.toString());
    const response = await fetch(edamamUrl.toString(), { method: "GET" });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Edamam API error:", response.status, errorText);
      return res
        .status(500)
        .json({ error: `Edamam API error: ${response.status}` });
    }

    const data = await response.json();
    if (!data.hints || data.hints.length === 0) {
      console.error("No food data found:", data);
      return res.status(404).json({ error: "No food data found" });
    }

    // Simplify the returned data, including serving sizes (the "measures" array)
    const formatted = data.hints.map((item) => {
      const food = item.food;
      // Map over the "measures" from the hint
      const servingSizes = item.measures
        ? item.measures.map((measure) => ({
            label: measure.label,
            weight: measure.weight,
          }))
        : [];

      return {
        name: food.label,
        calories: food.nutrients.ENERC_KCAL, // Energy in kcal
        protein: food.nutrients.PROCNT, // Protein in grams
        fat: food.nutrients.FAT, // Fat in grams
        carbs: food.nutrients.CHOCDF, // Carbs in grams
        servingSizes, // Array of { label, weight }
      };
    });

    res.json(formatted);
  } catch (err) {
    console.error("Error fetching from Edamam:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// --- Start the Server ---
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`✅ Backend running on http://127.0.0.1:${PORT}`);
});

require("dotenv").config();
const mongoose = require("mongoose");
const cors = require("cors");
const authRoutes = require("./routes/auth");

app.use(express.json());

const corsOptions = {
  origin: "http://localhost:5173", // Allow requests from this origin
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"], // Allow these HTTP methods
  allowedHeaders: ["Content-Type", "Authorization"], // Optionally allow specific headers
};

// Enable CORS with the defined options for all routes
app.use(cors(corsOptions));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB error:", err));

app.use("/api/auth", authRoutes);

app.listen(5001, () => {
  console.log("Server running on http://localhost:5001");
});
