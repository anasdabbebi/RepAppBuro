import React, { useState } from "react";
import { searchPublicRepair as searchPublicRepairApi } from "../api/publicApi.js";

function PublicTracking({ isStandalone = false }) {
  const [ticketNumber, setTicketNumber] = useState("");
  const [repair, setRepair] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!ticketNumber) return;
    setLoading(true);
    setRepair(null);
    setError("");
    try {
      const result = await searchPublicRepairApi(ticketNumber.trim().toUpperCase());
      setRepair(result);
      if (!result) {
        setError("Aucune fiche trouvee pour ce ticket");
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Service indisponible");
    } finally {
      setLoading(false);
    }
  };

  const wrapperClass = isStandalone ? "public-tracking standalone" : "public-tracking";

  return (
    <div className={wrapperClass}>
      <div className="page-header">
        <div>
          <h1>🔍 Suivi de votre reparation</h1>
          <p className="muted">Saisissez votre numero RAD pour consulter l'avancement.</p>
        </div>
      </div>

      <div className="search-form">
        <form onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Ex: RAD-001"
            value={ticketNumber}
            onChange={(e) => setTicketNumber(e.target.value.toUpperCase())}
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? "Recherche..." : "Rechercher"}
          </button>
        </form>
        {isStandalone && (
          <small>Tickets generes automatiquement depuis l'atelier.</small>
        )}
      </div>

      {error && <div className="error-message">{error}</div>}

      {repair && !error && (
        <div className="repair-result card">
          <h3>Ticket {repair.ticketNumber}</h3>
          <div className="repair-details">
            <p>
              <strong>Client:</strong> {repair.clientName || "—"}
            </p>
            <p>
              <strong>Appareil:</strong> {repair.deviceBrand} {repair.deviceModel}
            </p>
            <p>
              <strong>Statut:</strong>{" "}
              <span
                className={`status-pill status-${(repair.status || "EN_COURS")
                  .toLowerCase()
                  .replace(/_/g, "-")}`}
              >
                {repair.status || "EN_COURS"}
              </span>
            </p>
            <p>
              <strong>Date depot:</strong>{" "}
              {new Date(repair.depositDate).toLocaleDateString("fr-FR")}
            </p>
            <p>
              <strong>Date retour prevue:</strong>{" "}
              {new Date(repair.expectedReturnDate).toLocaleDateString("fr-FR")}
            </p>
            {repair.notes && (
              <p>
                <strong>Note atelier:</strong> {repair.notes}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default PublicTracking;
