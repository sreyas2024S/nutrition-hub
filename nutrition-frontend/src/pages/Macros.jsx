import React, { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip } from "recharts";

const COLORS = ["#22c55e", "#d1d5db"]; // green + gray

const MacroChart = ({ label, current, goal }) => {
  const data = [
    { name: "Consumed", value: Math.min(current, goal) },
    { name: "Remaining", value: Math.max(goal - current, 0) },
  ];

  return (
    <div className="flex flex-col items-center px-4">
      <h4 className="mb-2 font-semibold">{label}</h4>
      <PieChart width={820} height={220}>
        <Pie
          data={data}
          dataKey="value"
          outerRadius={100}
          innerRadius={60}
          label={({ name, value }) => `${name}: ${value.toFixed(1)}`}
          labelLine={true}
        >
          {data.map((_, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index]} />
          ))}
        </Pie>
        <Tooltip formatter={(val) => val.toFixed(1)} />
      </PieChart>
    </div>
  );
};

const Macros = () => {
  const [totals, setTotals] = useState({
    calories: 0,
    protein: 0,
    fat: 0,
    carbs: 0,
  });
  const [goals, setGoals] = useState(null);

  useEffect(() => {
    const rawLog = localStorage.getItem("foodLog");
    const rawGoals = localStorage.getItem("macroGoals");

    if (rawGoals) setGoals(JSON.parse(rawGoals));

    if (rawLog) {
      const log = JSON.parse(rawLog);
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
    }
  }, []);

  if (!goals) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <h2 className="text-2xl font-bold mb-4">Daily Macros</h2>
        <p className="text-gray-600 mb-4">No goals set yet.</p>
        <a href="/goals" className="text-blue-500 underline">
          Set your nutritional goals
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h2 className="text-3xl font-bold mb-6 text-center">
        Daily Macro Progress
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 justify-items-center mb-12">
        <MacroChart
          label="Calories"
          current={totals.calories}
          goal={goals.calories}
        />
        <MacroChart
          label="Protein (g)"
          current={totals.protein}
          goal={goals.protein}
        />
        <MacroChart label="Fat (g)" current={totals.fat} goal={goals.fat} />
        <MacroChart
          label="Carbs (g)"
          current={totals.carbs}
          goal={goals.carbs}
        />
      </div>

      <div className="text-center">
        <a
          href="/goals"
          className="inline-block bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded transition"
        >
          Adjust Goals
        </a>
      </div>
    </div>
  );
};

export default Macros;
