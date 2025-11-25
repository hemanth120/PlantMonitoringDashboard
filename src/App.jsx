// src/App.jsx
import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";
import GaugeCard from "./GaugeCard";
import "./App.css";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL;
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

function App() {
  const [telemetry, setTelemetry] = useState({
    temperature: null,
    humidity: null,
    pressure: null,
    altitude: null,
    soilMoisture: null,
  });

  const [pumpOn, setPumpOn] = useState(false);
  const [sending, setSending] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);

  useEffect(() => {
    // 👇 create socket connection when component mounts
    const socket = io(SOCKET_URL, {
      transports: ["websocket", "polling"],
    });

    socket.on("connect", () => {
      console.log("✅ Connected to backend via Socket.IO");
      setSocketConnected(true);
    });

    socket.on("disconnect", () => {
      console.log("❌ Disconnected from backend");
      setSocketConnected(false);
    });

    socket.on("telemetry", (data) => {
      console.log("📨 Telemetry received:", data);
      // merge new data so even one-sensor updates refresh the UI
      setTelemetry((prev) => ({
        ...prev,
        ...data,
      }));
    });

    // cleanup on unmount
    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("telemetry");
      socket.disconnect();
    };
  }, []);

  const handleToggle = async () => {
    const newState = !pumpOn;
    setPumpOn(newState);
    setSending(true);

    try {
      await fetch(`${BACKEND_URL}/api/control`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ pumpOn: newState }),
      });
    } catch (err) {
      console.error("Failed to send control command", err);
      // revert if error
      setPumpOn(!newState);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Green House Monitoring System 🌱</h1>
       
        <p style={{ fontSize: "0.9rem", color: socketConnected ? "#4ade80" : "#f97373" }}>
          Socket status: {socketConnected ? "Connected" : "Not connected"}
        </p>
      </header>

      {/* 🔍 Debug: raw telemetry view */}
      <pre
        style={{
          background: "#020617",
          padding: "10px 14px",
          borderRadius: "10px",
          maxWidth: "520px",
          margin: "0 auto 18px",
          fontSize: "0.8rem",
          color: "#e5e7eb",
          border: "1px solid #1f2937",
        }}
      >
        {JSON.stringify(telemetry, null, 2)}
      </pre>

      <main className="dashboard">
        <section className="gauges-grid">
          <GaugeCard
            label="Temperature"
            value={telemetry.temperature}
            unit="°C"
            min={-10}
            max={60}
          />
          <GaugeCard
            label="Humidity"
            value={telemetry.humidity}
            unit="%"
            min={0}
            max={100}
          />
          <GaugeCard
            label="Pressure"
            value={telemetry.pressure}
            unit="hPa"
            min={900}
            max={1100}
          />
          <GaugeCard
            label="Altitude"
            value={telemetry.altitude}
            unit="m"
            min={0}
            max={500}
          />
          <GaugeCard
            label="Soil Moisture"
            value={telemetry.soilMoisture}
            unit="%"
            min={0}
            max={100}
          />
        </section>

        <section className="control-panel">
          <h2>Irrigation Control</h2>
          <p>Use the switch to turn the pump ON/OFF (sent via MQTT).</p>

          <div className="toggle-wrapper">
            <span className="toggle-label">Pump</span>
            <label className="switch">
              <input
                type="checkbox"
                checked={pumpOn}
                onChange={handleToggle}
                disabled={sending}
              />
              <span className="slider round"></span>
            </label>
            <span className={`status ${pumpOn ? "on" : "off"}`}>
              {pumpOn ? "ON" : "OFF"}
            </span>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
