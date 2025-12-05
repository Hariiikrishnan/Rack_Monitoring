import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer
} from "recharts";

export default function TrendChart({ label, data }) {
  return (
    <div className="chart-card b">
      <h3>{label.toUpperCase()} Trend</h3>

      <ResponsiveContainer width="100%" height="75%">
        <LineChart data={data}>
          <CartesianGrid stroke="#ddd" />
          <XAxis dataKey="timestamp" hide />
          <YAxis stroke="#555" />
          <Tooltip />
          <Line type="monotone" dataKey="value" stroke="#1976d2" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
