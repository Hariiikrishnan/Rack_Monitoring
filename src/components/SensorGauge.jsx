import React from "react";
import {
  RadialBarChart,
  RadialBar,
  ResponsiveContainer
} from "recharts";

export default function SensorGauge({ label, value, max }) {
  const data = [{ name: label, value, fill: "#2196f3" }];

  return (
    <div className="gauge-card">
      <h2 className="gauge-label">{label}</h2>

      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          cx="50%"
          cy="70%"
          innerRadius="60%"
          outerRadius="100%"
          startAngle={180}
          endAngle={0}
          data={data}
        >
          <RadialBar
            dataKey="value"
            cornerRadius={10}
            background={{ fill: "#eee" }}
            fill="#2196f3"
            max={max}
          />
        </RadialBarChart>
      </ResponsiveContainer>

      <div className="gauge-value">{value}</div>
    </div>
  );
}
