import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext.js";
import {
  createRepair,
  deleteRepair,
  fetchRepairs,
  updateRepair,
} from "../api/repairsApi.js";

const STATUS_OPTIONS = [
  { value: "EN_COURS", label: "En cours" },
  { value: "EN_ATTENTE_PIECE", label: "Attente piece" },
  { value: "TERMINE", label: "Terminee" },
  { value: "A_FACTURER", label: "A facturer" },
  { value: "LIVRE", label: "Livre" },
  { value: "ANNULE", label: "Annule" },
];

const initialFormState = {
  clientName: "",
  clientPhone: "",
  deviceBrand: "",
  deviceModel: "",
  depositDate: new Date().toISOString().split("T")[0],
  expectedReturnDate: new Date().toISOString().split("T")[0],
  description: "",
  technician: "",
};

const LIST_ALLOWED_ROLES = ["RSC", "TECH", "RESP", "ADMIN"];

const isAuthorizationError = (error) => {
  const status = error?.response?.status;
  return Boolean(error?.isAuthorizationError) || status === 401 || status === 403;
};

const resolveErrorMessage = (error, fallback) =>
  error?.userMessage || error?.response?.data?.error || error?.message || fallback;

function Reparations() {
  const { user } = useAuth();
  const [repairs, setRepairs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [formData, setFormData] = useState(initialFormState);
  const [selectedRepair, setSelectedRepair] = useState(null);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [forbidden, setForbidden] = useState(false);

  const canList = LIST_ALLOWED_ROLES.includes(user?.role);
  const canCreate = ["ADMIN", "RESP", "RSC"].includes(user?.role);
  const canUpdate = ["ADMIN", "RESP", "TECH", "RSC"].includes(user?.role);
  const canDelete = ["ADMIN", "RESP"].includes(user?.role);

  const loadRepairs = useCallback(async () => {
    if (!canList) return;
    try {
      setLoading(true);
      setForbidden(false);
      const data = await fetchRepairs();
      setRepairs(data);
      setError("");
    } catch (err) {
      if (isAuthorizationError(err)) {
        setForbidden(true);
        setError(
          resolveErrorMessage(
            err,
            "Vous n'avez pas l'autorisation de consulter les réparations."
          )
        );
      } else {
        setError(resolveErrorMessage(err, "Chargement impossible"));
      }
    } finally {
      setLoading(false);
    }
  }, [canList]);

  useEffect(() => {
    if (!user) return;
    if (!canList) {
      setForbidden(true);
      setLoading(false);
      setRepairs([]);
      setError("Votre rôle ne permet pas de consulter les réparations.");
      return;
    }
    loadRepairs();
  }, [user, canList, loadRepairs]);

  const filteredRepairs = useMemo(() => {
    return repairs.filter((repair) => {
      const matchesStatus =
        statusFilter === "ALL" || repair.status === statusFilter;
      const term = searchTerm.toLowerCase();
      const matchesSearch =
        !term ||
        repair.clientName.toLowerCase().includes(term) ||
        repair.ticketNumber.toLowerCase().includes(term);
      return matchesStatus && matchesSearch;
    });
  }, [repairs, statusFilter, searchTerm]);

  const handleCreateRepair = async (e) => {
    e.preventDefault();
    if (!canCreate) return;
    setSubmitting(true);
    setError("");
    try {
      const payload = { ...formData, status: "EN_COURS" };
      const newRepair = await createRepair(payload);
      setRepairs((prev) => [newRepair, ...prev]);
      setShowCreateModal(false);
      setFormData(initialFormState);
    } catch (err) {
      setError(resolveErrorMessage(err, "Création impossible"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateRepair = async (updates) => {
    if (!selectedRepair) return;
    if (!canUpdate) return;
    setSubmitting(true);
    try {
      const updated = await updateRepair(selectedRepair._id, updates);
      setRepairs((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
      setSelectedRepair(updated);
    } catch (err) {
      setError(resolveErrorMessage(err, "Mise à jour impossible"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRepair = async (repairId) => {
    if (!canDelete) return;
    if (!window.confirm("Supprimer cette fiche ?")) return;
    try {
      await deleteRepair(repairId);
      setRepairs((prev) => prev.filter((item) => item._id !== repairId));
      setShowDetail(false);
    } catch (err) {
      setError(resolveErrorMessage(err, "Suppression impossible"));
    }
  };

  const openDetail = (repair) => {
    setSelectedRepair(repair);
    setShowDetail(true);
  };

  const closeDetail = () => {
    setShowDetail(false);
    setSelectedRepair(null);
  };

  if (forbidden) {
    return (
      <div className="reparations">
        <div className="error-message">
          {error || "Votre rôle ne permet pas d'accéder aux réparations."}
        </div>
        <p className="muted">Contactez un administrateur pour ajuster vos droits.</p>
      </div>
    );
  }

  if (loading) {
    return <div className="loading">Chargement des reparations...</div>;
  }

  return (
    <div className="reparations">
      <div className="page-header">
        <div>
          <h1>🔧 Parc reparations ({filteredRepairs.length})</h1>
          <p className="muted">Tickets automatiquement numerotes RAD-XXX.</p>
        </div>
        {canCreate && (
          <button className="btn-primary" onClick={() => setShowCreateModal(true)}>
            ➕ Nouvelle reparation
          </button>
        )}
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="filters-card card">
        <input
          type="search"
          placeholder="Rechercher client ou ticket"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="ALL">Tous les statuts</option>
          {STATUS_OPTIONS.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>
      </div>

      <div className="table-container">
        <table className="repairs-table">
          <thead>
            <tr>
              <th>Ticket</th>
              <th>Client</th>
              <th>Appareil</th>
              <th>Statut</th>
              <th>Technicien</th>
              <th>Depot</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filteredRepairs.map((repair) => (
              <tr key={repair._id}>
                <td>{repair.ticketNumber}</td>
                <td>
                  {repair.clientName}
                  <br />
                  <small>{repair.clientPhone}</small>
                </td>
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
                <td>{repair.technician || "Non assigne"}</td>
                <td>{new Date(repair.depositDate).toLocaleDateString("fr-FR")}</td>
                <td>
                  <button className="ghost-btn" onClick={() => openDetail(repair)}>
                    Voir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showCreateModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <h2>Nouvelle reparation</h2>
              <button className="ghost-btn" onClick={() => setShowCreateModal(false)}>
                ✕
              </button>
            </div>
            <form className="modal-body" onSubmit={handleCreateRepair}>
              <div className="form-row">
                <label>
                  Nom client
                  <input
                    value={formData.clientName}
                    onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                    required
                  />
                </label>
                <label>
                  Telephone
                  <input
                    value={formData.clientPhone}
                    onChange={(e) => setFormData({ ...formData, clientPhone: e.target.value })}
                    required
                  />
                </label>
              </div>
              <div className="form-row">
                <label>
                  Marque
                  <input
                    value={formData.deviceBrand}
                    onChange={(e) => setFormData({ ...formData, deviceBrand: e.target.value })}
                    required
                  />
                </label>
                <label>
                  Modele
                  <input
                    value={formData.deviceModel}
                    onChange={(e) => setFormData({ ...formData, deviceModel: e.target.value })}
                    required
                  />
                </label>
              </div>
              <div className="form-row">
                <label>
                  Date depot
                  <input
                    type="date"
                    value={formData.depositDate}
                    onChange={(e) => setFormData({ ...formData, depositDate: e.target.value })}
                    required
                  />
                </label>
                <label>
                  Retour prevu
                  <input
                    type="date"
                    value={formData.expectedReturnDate}
                    onChange={(e) => setFormData({ ...formData, expectedReturnDate: e.target.value })}
                    required
                  />
                </label>
              </div>
              <label>
                Description
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </label>
              <div className="modal-footer">
                <button type="button" className="ghost-btn" onClick={() => setShowCreateModal(false)}>
                  Annuler
                </button>
                <button type="submit" disabled={submitting}>
                  {submitting ? "Creation..." : "Enregistrer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDetail && selectedRepair && (
        <div className="modal-overlay">
          <div className="modal-card large">
            <div className="modal-header">
              <div>
                <h2>{selectedRepair.ticketNumber}</h2>
                <p className="muted">{selectedRepair.clientName}</p>
              </div>
              <button className="ghost-btn" onClick={closeDetail}>
                ✕
              </button>
            </div>
            <div className="modal-body grid">
              <div>
                <label>
                  Statut
                  <select
                    value={selectedRepair.status || "EN_COURS"}
                    onChange={(e) =>
                      setSelectedRepair((prev) => ({ ...prev, status: e.target.value }))
                    }
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Technicien
                  <input
                    value={selectedRepair.technician || ""}
                    onChange={(e) =>
                      setSelectedRepair((prev) => ({ ...prev, technician: e.target.value }))
                    }
                  />
                </label>
                <label>
                  Notes atelier
                  <textarea
                    rows={3}
                    value={selectedRepair.notes || ""}
                    onChange={(e) =>
                      setSelectedRepair((prev) => ({ ...prev, notes: e.target.value }))
                    }
                  />
                </label>
              </div>
              <div>
                <div className="form-row">
                  <label>
                    Pieces (TND)
                    <input
                      type="number"
                      value={selectedRepair.partsCost || 0}
                      onChange={(e) =>
                        setSelectedRepair((prev) => ({ ...prev, partsCost: Number(e.target.value) }))
                      }
                    />
                  </label>
                  <label>
                    Heures MO
                    <input
                      type="number"
                      step="0.1"
                      value={selectedRepair.laborHours || 0}
                      onChange={(e) =>
                        setSelectedRepair((prev) => ({ ...prev, laborHours: Number(e.target.value) }))
                      }
                    />
                  </label>
                </div>
                <label>
                  Tarif horaire (TND)
                  <input
                    type="number"
                    value={selectedRepair.laborRate || 0}
                    onChange={(e) =>
                      setSelectedRepair((prev) => ({ ...prev, laborRate: Number(e.target.value) }))
                    }
                  />
                </label>
                <label>
                  Retour prevu
                  <input
                    type="date"
                    value={
                      selectedRepair.expectedReturnDate
                        ? selectedRepair.expectedReturnDate.slice(0, 10)
                        : ""
                    }
                    onChange={(e) =>
                      setSelectedRepair((prev) => ({ ...prev, expectedReturnDate: e.target.value }))
                    }
                  />
                </label>
              </div>
            </div>
            <div className="modal-footer spaced">
              {canDelete && (
                <button
                  className="btn-danger"
                  onClick={() => handleDeleteRepair(selectedRepair._id)}
                  disabled={submitting}
                >
                  Supprimer
                </button>
              )}
              <div>
                <button className="ghost-btn" onClick={closeDetail}>
                  Fermer
                </button>
                {canUpdate && (
                  <button
                    onClick={() => handleUpdateRepair(selectedRepair)}
                    disabled={submitting}
                  >
                    {submitting ? "Sauvegarde..." : "Mettre a jour"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Reparations;
