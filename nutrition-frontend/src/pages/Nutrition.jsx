import React, { useState, useEffect } from "react";

const Nutrition = ({ user }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [log, setLog] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedFood, setSelectedFood] = useState(null);

  // Fetch user-specific food log
  useEffect(() => {
    if (user?.googleId) {
      fetch(`http://localhost:5001/api/auth/user/log/${user.googleId}`)
        .then((res) => res.json())
        .then((data) => setLog(data))
        .catch((err) => console.error("Failed to fetch log", err));
    }
  }, [user]);

  // Debounce search effect: only search if query length >= 3
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (query.trim().length >= 3) {
        handleSearch();
      } else {
        setResults([]);
        setError("");
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const handleSearch = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("http://127.0.0.1:5001/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Search failed");
        setResults([]);
      } else {
        setResults(data);
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setError("Network error");
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddClick = (food) => {
    setSelectedFood(food);
    setModalOpen(true);
  };

  const handleConfirmQuantity = async (grams) => {
    if (!selectedFood || !user?.googleId) return;
    const scale = grams / 100;
    const scaledFood = {
      ...selectedFood,
      quantity: grams,
      calories: Number((selectedFood.calories * scale).toFixed(2)),
      protein: Number((selectedFood.protein * scale).toFixed(2)),
      fat: Number((selectedFood.fat * scale).toFixed(2)),
      carbs: Number((selectedFood.carbs * scale).toFixed(2)),
    };
    try {
      await fetch("http://localhost:5001/api/auth/user/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ googleId: user.googleId, food: scaledFood }),
      });
      setLog((prev) => [...prev, scaledFood]);
    } catch (err) {
      console.error("Failed to save to server", err);
    } finally {
      setModalOpen(false);
      setSelectedFood(null);
    }
  };

  const removeFromLog = async (index) => {
    try {
      await fetch(
        `http://localhost:5001/api/auth/user/log/${user.googleId}/${index}`,
        {
          method: "DELETE",
        }
      );
      setLog((prev) => prev.filter((_, i) => i !== index));
    } catch (err) {
      console.error("Failed to remove item", err);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h2 className="text-3xl font-bold mb-6">Nutrition Tracker</h2>
      <div className="flex flex-col md:flex-row gap-6">
        {/* Left: Search and results */}
        <div className="flex-1">
          <div className="mb-4">
            <input
              type="text"
              placeholder="Enter food name..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full border p-2 rounded"
            />
          </div>
          {loading && <p>Loading...</p>}
          {error && <p className="text-red-500">{error}</p>}
          {results.length > 0 && (
            <div className="space-y-4">
              {results.map((food, i) => (
                <div key={i} className="border p-4 rounded shadow">
                  <h3 className="font-semibold capitalize">{food.name}</h3>
                  <p>Calories (per 100g): {food.calories}</p>
                  <p>Protein (per 100g): {food.protein} g</p>
                  <p>Fat (per 100g): {food.fat} g</p>
                  <p>Carbs (per 100g): {food.carbs} g</p>
                  {food.servingSizes?.length > 0 && (
                    <div className="mt-2">
                      <h4 className="font-bold">Serving Sizes:</h4>
                      <ul className="list-disc list-inside">
                        {food.servingSizes.map((s, idx) => (
                          <li key={idx}>
                            {s.label} - {s.weight} grams
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <button
                    onClick={() => handleAddClick(food)}
                    className="mt-2 bg-green-500 text-white px-3 py-1 rounded"
                  >
                    Add to Log
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        {/* Right: Food log */}
        <div className="flex-1">
          <FoodLog log={log} removeFromLog={removeFromLog} />
        </div>
      </div>
      {modalOpen && selectedFood && (
        <QuantityModal
          food={selectedFood}
          onConfirm={handleConfirmQuantity}
          onCancel={() => {
            setModalOpen(false);
            setSelectedFood(null);
          }}
        />
      )}
    </div>
  );
};

// FoodLog component definition
const FoodLog = ({ log, removeFromLog }) => {
  const totals = log.reduce(
    (acc, food) => ({
      calories: acc.calories + (food.calories || 0),
      protein: acc.protein + (food.protein || 0),
      fat: acc.fat + (food.fat || 0),
      carbs: acc.carbs + (food.carbs || 0),
    }),
    { calories: 0, protein: 0, fat: 0, carbs: 0 }
  );

  return (
    <div className="border p-4 rounded shadow">
      <h2 className="text-xl font-bold mb-4">Food Log</h2>
      {log.length === 0 ? (
        <p>No foods logged yet.</p>
      ) : (
        <>
          <ul className="space-y-2">
            {log.map((food, idx) => (
              <li
                key={idx}
                className="border p-2 rounded flex justify-between items-center"
              >
                <div>
                  <span className="font-semibold capitalize">{food.name}</span>{" "}
                  — Quantity: {food.quantity}g, Calories: {food.calories},
                  Protein: {food.protein}g, Fat: {food.fat}g, Carbs:{" "}
                  {food.carbs}g
                </div>
                <button
                  onClick={() => removeFromLog(idx)}
                  className="bg-red-500 text-white px-2 py-1 rounded"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4 p-4 border rounded">
            <h3 className="font-bold">Daily Totals</h3>
            <p>Calories: {totals.calories.toFixed(2)}</p>
            <p>Protein: {totals.protein.toFixed(2)} g</p>
            <p>Fat: {totals.fat.toFixed(2)} g</p>
            <p>Carbs: {totals.carbs.toFixed(2)} g</p>
          </div>
        </>
      )}
    </div>
  );
};

// QuantityModal component definition
const QuantityModal = ({ food, onConfirm, onCancel }) => {
  const [quantity, setQuantity] = useState(100);

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="absolute inset-0 bg-black opacity-10"></div>
      <div className="relative bg-white rounded-lg shadow-lg p-6 max-w-md w-full">
        <h3 className="text-xl font-bold mb-4">
          Enter quantity for {food.name}
        </h3>
        <div className="mb-4">
          <label className="block mb-2">Quantity (grams):</label>
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className="w-full border p-2 rounded"
          />
        </div>
        <div className="flex justify-end gap-2">
          <button onClick={onCancel} className="px-4 py-2 bg-gray-300 rounded">
            Cancel
          </button>
          <button
            onClick={() => onConfirm(quantity)}
            className="px-4 py-2 bg-blue-500 text-white rounded"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

export default Nutrition;
