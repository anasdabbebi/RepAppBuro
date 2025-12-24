import React, { useEffect, useMemo, useState } from "react";
import { fetchRepairs } from "../api/repairsApi.js";

function Dashboard() {
  const [repairs, setRepairs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        const data = await fetchRepairs();
        if (active) {
          setRepairs(data);
        }
      } catch (err) {
        setError(err?.response?.data?.error || "Impossible de charger les reparations");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const total = repairs.length;
    const inProgress = repairs.filter((r) => ["EN_COURS", "EN_ATTENTE_PIECE"].includes(r.status)).length;
    const completed = repairs.filter((r) => r.status === "TERMINE").length;
    const toInvoice = repairs.filter((r) => r.status === "A_FACTURER").length;
    return { total, inProgress, completed, toInvoice };
  }, [repairs]);

  const highlightRepairs = useMemo(() => repairs.slice(0, 5), [repairs]);

  return (
    <div className="dashboard">
      <div className="page-header">
        <div>
          <h1>📊 Dashboard atelier</h1>
          <p className="muted">Vue temps reel des tickets RepAppBuro.</p>
        </div>
        <button className="ghost-btn" onClick={() => window.location.reload()}>
          🔁 Refresh
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <p>Total reparations</p>
          <div className="stat-number primary">{stats.total}</div>
        </div>
        <div className="stat-card">
          <p>En cours</p>
          <div className="stat-number warning">{stats.inProgress}</div>
        </div>
        <div className="stat-card">
          <p>Terminees</p>
          <div className="stat-number success">{stats.completed}</div>
        </div>
        <div className="stat-card">
          <p>A facturer</p>
          <div className="stat-number accent">{stats.toInvoice}</div>
        </div>
      </div>

      <div className="card" style={{ marginTop: "2rem" }}>
        <div className="section-header">
          <h2>Tickets recents</h2>
          <span>{repairs.length} enregistrements</span>
        </div>
        {loading ? (
          <p>Chargement des reparations...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Client</th>
                <th>Appareil</th>
                <th>Statut</th>
                <th>Retour prevu</th>
              </tr>
            </thead>
            <tbody>
              {highlightRepairs.map((repair) => (
                <tr key={repair._id}>
                  <td>{repair.ticketNumber}</td>
                  <td>{repair.clientName}</td>
                  <td>
                    {repair.deviceBrand} {repair.deviceModel}
                  </td>
                  <td>
                    <span
                      className={`status-pill status-${(repair.status || "EN_COURS")
                        .toLowerCase()
                        .replace(/_/g, "-")}`}
                    >
                      {repair.status || "EN_COURS"}
                    </span>
                  </td>
                  <td>{new Date(repair.expectedReturnDate).toLocaleDateString("fr-FR")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
