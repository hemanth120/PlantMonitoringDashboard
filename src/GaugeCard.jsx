// src/GaugeCard.jsx
import React from "react";
import "./GaugeCard.css";

const GaugeCard = ({ label, value, unit, min = 0, max = 100 }) => {
  const safeValue =
    value === null || value === undefined || isNaN(value)
      ? min
      : Math.min(Math.max(value, min), max);

  const percentage = ((safeValue - min) / (max - min)) * 100;
  const angle = (percentage * 180) / 100 - 90; // -90deg to +90deg

  return (
    <div className="gauge-card">
      <h3 className="gauge-label">{label}</h3>
      <div className="gauge">
        <div className="gauge-arc">
          <div
            className="gauge-needle"
            style={{ transform: `rotate(${angle}deg)` }}
          />
          <div className="gauge-center" />
        </div>
      </div>
      <div className="gauge-value">
        {value !== null && value !== undefined ? value.toFixed(1) : "--"}{" "}
        <span className="gauge-unit">{unit}</span>
      </div>
    </div>
  );
};

export default GaugeCard;
