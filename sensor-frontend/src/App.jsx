import { useEffect, useState } from "react";
import "./App.css";

const API_BASE_URL = "http://192.168.8.100:8000";

function App() {
  const [latestReading, setLatestReading] = useState(null);
  const [allReadings, setAllReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      setError("");

      const latestRes = await fetch(`${API_BASE_URL}/api/readings/latest`);
      const latestData = await latestRes.json();

      const allRes = await fetch(`${API_BASE_URL}/api/readings`);
      const allData = await allRes.json();

      if (latestData?.data) {
        setLatestReading(latestData.data);
      } else if (latestData?.device_id) {
        setLatestReading(latestData);
      } else {
        setLatestReading(null);
      }

      setAllReadings(allData?.data || []);
    } catch (err) {
      setError("Failed to fetch sensor data");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    const interval = setInterval(() => {
      fetchData();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="app">
      <div className="container">
        <h1>ESP32 HC-SR04 Dashboard</h1>
        <p className="subtitle">Live sensor readings from FastAPI backend</p>

        {loading && <p className="loading">Loading...</p>}
        {error && <p className="error">{error}</p>}

        <div className="grid">
          <div className="card latest-card">
            <h2>Latest Reading</h2>

            {latestReading ? (
              <div className="latest-content">
                <p>
                  <span>Device ID:</span> {latestReading.device_id}
                </p>
                <p>
                  <span>Distance:</span> {latestReading.distance_cm} cm
                </p>
                <p>
                  <span>Timestamp:</span> {latestReading.timestamp}
                </p>
              </div>
            ) : (
              <p>No latest reading found</p>
            )}
          </div>

          <div className="card status-card">
            <h2>Status</h2>
            <div className="status-box">
              <div className="status-dot"></div>
              <span>Auto-updating every 5 seconds</span>
            </div>
            <p className="small-text">
              Backend: {API_BASE_URL}
            </p>
          </div>
        </div>

        <div className="card table-card">
          <h2>All Readings</h2>

          {allReadings.length === 0 ? (
            <p>No readings available</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Device ID</th>
                    <th>Distance (cm)</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {allReadings
                    .slice()
                    .reverse()
                    .map((reading, index) => (
                      <tr key={index}>
                        <td>{index + 1}</td>
                        <td>{reading.device_id}</td>
                        <td>{reading.distance_cm}</td>
                        <td>{reading.timestamp}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;