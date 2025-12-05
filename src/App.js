import React, { useEffect, useState } from "react";
import mockData from "./data/mockData.json";
import { evaluateRules } from "./utils/rulesEngine";

import SensorGauge from "./components/SensorGauge";
import SensorIcon from "./components/SensorIcon";
import TrendChart from "./components/TrendChart";
import AlertsPanel from "./components/AlertsPanel";

import "./styles/professional.css";

export default function App() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState("temperature");

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((i) => (i + 1) % mockData.length);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const current = mockData[index];
  const evaluation = evaluateRules(current);

  return (
    <div className="dash-root">

      {/* HEADER */}
      <header className="dash-header">
        <h1>Smart Rack Monitoring Dashboard</h1>
        <div className="meta-row">
          <span><b>Timestamp:</b> {evaluation.timestamp}</span>
          <span><b>Overall:</b> {evaluation.overall}</span>
        </div>
      </header>

      {/* CONTENT GRID */}
      <div className="content-grid">

        {/* LEFT: GAUGE + ICONS */}
        <div className="left-panel a">

          <SensorGauge
            label={selected.toUpperCase()}
            value={current[selected]}
            max={selected === "temperature" ? 60 :
                 selected === "humidity" ? 100 :
                 selected === "voltage" ? 250 :
                 selected === "current" ? 20 :
                 selected === "noise" ? 120 :
                 selected === "vibration" ? 20 :
                 selected === "smoke" ? 100 : 100}
          />

          {/* ICONS ROW */}
          <div className="icon-row">
            <SensorIcon type="temperature" onHover={() => setSelected("temperature")} active={selected==="temperature"} />
            <SensorIcon type="humidity" onHover={() => setSelected("humidity")} active={selected==="humidity"} />
            <SensorIcon type="voltage" onHover={() => setSelected("voltage")} active={selected==="voltage"} />
            <SensorIcon type="current" onHover={() => setSelected("current")} active={selected==="current"} />
            <SensorIcon type="noise" onHover={() => setSelected("noise")} active={selected==="noise"} />
            <SensorIcon type="vibration" onHover={() => setSelected("vibration")} active={selected==="vibration"} />
            <SensorIcon type="smoke" onHover={() => setSelected("smoke")} active={selected==="smoke"} />
          </div>
        </div>

        {/* RIGHT: TREND CHART */}
        <TrendChart
          label={selected}
          data={mockData.map((d) => ({
            timestamp: d.timestamp,
            value: d[selected]
          }))}
        />

      <AlertsPanel actions={evaluation.actions} />
      </div>

      {/* BOTTOM ALERTS SECTION (ONLY THIS SCROLLS) */}
    </div>
  );
}
