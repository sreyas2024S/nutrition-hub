import React, { useEffect, useState } from "react";

const defaultGoals = {
  calories: 2000,
  protein: 150,
  fat: 70,
  carbs: 250,
};

const Goals = () => {
  const [goals, setGoals] = useState(defaultGoals);
  const [totals, setTotals] = useState({
    calories: 0,
    protein: 0,
    fat: 0,
    carbs: 0,
  });
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(defaultGoals);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("macroGoals"));
    if (saved) {
      setGoals(saved);
      setForm(saved);
    }

    const log = JSON.parse(localStorage.getItem("foodLog")) || [];
    const sum = log.reduce(
      (acc, food) => ({
        calories: acc.calories + (food.calories || 0),
        protein: acc.protein + (food.protein || 0),
        fat: acc.fat + (food.fat || 0),
        carbs: acc.carbs + (food.carbs || 0),
      }),
      { calories: 0, protein: 0, fat: 0, carbs: 0 }
    );

    setTotals(sum);
  }, []);

  const openModal = () => setEditing(true);
  const closeModal = () => setEditing(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: Number(e.target.value) });
  };

  const saveGoals = () => {
    setGoals(form);
    localStorage.setItem("macroGoals", JSON.stringify(form));
    closeModal();
  };

  return (
    <div className="relative max-w-2xl mx-auto p-6">
      <h2 className="text-3xl font-bold mb-6 text-center">
        Your Daily Nutrition Goals
      </h2>

      <div className="grid grid-cols-2 gap-4 text-lg mb-6">
        {Object.entries(goals).map(([key, value]) => (
          <div
            key={key}
            className="bg-white border rounded p-4 shadow flex flex-col items-center"
          >
            <span className="capitalize font-semibold text-gray-700">
              {key}
            </span>
            <span className="text-xl">{value}</span>
          </div>
        ))}
      </div>

      <div className="mb-10 text-center">
        <button
          onClick={openModal}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          Edit Goals
        </button>
      </div>

      <div>
        <h3 className="text-2xl font-semibold mb-2">Today's Progress</h3>
        <ul className="space-y-2 text-lg">
          {["calories", "protein", "fat", "carbs"].map((macro) => (
            <li key={macro}>
              <span className="capitalize">{macro}:</span> {totals[macro]} /{" "}
              {goals[macro]}
            </li>
          ))}
        </ul>
      </div>

      {/* Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Dim background overlay with light black */}
          <div className="absolute inset-0 bg-black opacity-10"></div>
          {/* Modal content */}
          <div className="relative bg-white p-6 rounded-lg shadow-lg w-full max-w-md z-50">
            <h3 className="text-xl font-bold mb-4">Edit Daily Goals</h3>
            <div className="grid grid-cols-2 gap-4">
              {Object.entries(form).map(([key, value]) => (
                <div key={key}>
                  <label className="block text-sm capitalize mb-1">{key}</label>
                  <input
                    type="number"
                    name={key}
                    value={value}
                    onChange={handleChange}
                    className="w-full border rounded p-2"
                  />
                </div>
              ))}
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={closeModal}
                className="px-4 py-2 bg-gray-300 rounded"
              >
                Cancel
              </button>
              <button
                onClick={saveGoals}
                className="px-4 py-2 bg-blue-600 text-white rounded"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Goals;
