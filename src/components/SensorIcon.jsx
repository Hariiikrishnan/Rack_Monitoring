import React from "react";
import { FaTemperatureHigh, FaWater, FaBolt, FaPlug, FaVolumeUp, FaVial, FaSmoking } from "react-icons/fa";

export default function SensorIcon({ type, onHover, active }) {
  const icons = {
    temperature: <FaTemperatureHigh />,
    humidity: <FaWater />,
    voltage: <FaBolt />,
    current: <FaPlug />,
    noise: <FaVolumeUp />,
    vibration: <FaVial />,
    smoke: <FaSmoking />
  };

  return (
    <div
      className={`sensor-icon ${active ? "active-icon" : ""}`}
      onMouseEnter={onHover}
    >
      {icons[type]}
      <small>{type}</small>
    </div>
  );
}
