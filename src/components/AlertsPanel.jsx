import React from "react";

export default function AlertsPanel({ actions }) {
  return (
    <div className="alerts-panel c">
      <h3>System Alerts</h3>

      <div className="alerts-scroll">
        {(!actions || actions.length === 0) && (
          <div>No active alerts</div>
        )}
        

        {actions && actions.map((act, i) => {
          const level = act?.level ?? "INFO";
          const sensor = act?.sensor ?? "Unknown Sensor";
          const actionText = act?.action ?? "No action specified";

          return (
            <div key={i} className="alert-item">
              <b>{level}</b> — {sensor.toUpperCase()}
              <br />
              <span style={{ fontSize: "13px", color: "#444" }}>
                {actionText}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
