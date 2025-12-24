import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "../context/AuthContext.js";
import {
  createClient,
  deleteClient,
  fetchClients,
  updateClient,
} from "../api/clientsApi.js";

const initialForm = {
  name: "",
  phone: "",
  email: "",
  address: "",
  type: "particulier",
};

const ALLOWED_ROLES = ["RSC", "RESP", "ADMIN"];

function Clients() {
  const { user } = useAuth();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  const [forbidden, setForbidden] = useState(false);

  const canAccess = ALLOWED_ROLES.includes(user?.role);

  const loadClients = useCallback(async () => {
    if (!canAccess) return;
    setLoading(true);
    setError("");
    try {
      const data = await fetchClients();
      setClients(data);
    } catch (err) {
      setError(err?.response?.data?.message || "Chargement impossible");
    } finally {
      setLoading(false);
    }
  }, [canAccess]);

  useEffect(() => {
    if (!user) return;
    if (!canAccess) {
      setForbidden(true);
      setLoading(false);
      setClients([]);
      return;
    }
    loadClients();
  }, [user, canAccess, loadClients]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canAccess) return;
    setSubmitting(true);
    setError("");
    try {
      if (editingId) {
        const updated = await updateClient(editingId, form);
        setClients((prev) =>
          prev.map((client) => (client._id === updated._id ? updated : client))
        );
      } else {
        const created = await createClient(form);
        setClients((prev) => [created, ...prev]);
      }
      setForm(initialForm);
      setEditingId(null);
    } catch (err) {
      setError(err?.response?.data?.message || "Sauvegarde impossible");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (client) => {
    setEditingId(client._id);
    setForm({
      name: client.name || "",
      phone: client.phone || "",
      email: client.email || "",
      address: client.address || "",
      type: client.type || "particulier",
    });
  };

  const handleDelete = async (clientId) => {
    if (!window.confirm("Supprimer ce client ?")) return;
    try {
      await deleteClient(clientId);
      setClients((prev) => prev.filter((client) => client._id !== clientId));
      if (editingId === clientId) {
        setEditingId(null);
        setForm(initialForm);
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Suppression impossible");
    }
  };

  const filteredClients = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return clients;
    return clients.filter((client) =>
      [client.name, client.phone, client.email]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(term))
    );
  }, [clients, search]);

  if (!user) {
    return <div className="clients">Connectez-vous pour voir vos clients.</div>;
  }

  if (forbidden) {
    return (
      <div className="clients">
        <div className="error-message">
          Votre rôle ne permet pas de consulter les clients.
        </div>
      </div>
    );
  }

  return (
    <div className="clients">
      <h1>👥 Clients</h1>

      {error && <div className="error-message">{error}</div>}

      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <h2>{editingId ? "Modifier un client" : "Ajouter un client"}</h2>
        <form onSubmit={handleSubmit} className="form-grid">
          <input
            name="name"
            placeholder="Nom complet"
            value={form.name}
            onChange={handleChange}
            required
          />
          <input
            name="phone"
            placeholder="Téléphone"
            value={form.phone}
            onChange={handleChange}
            required
          />
          <input
            type="email"
            name="email"
            placeholder="Email (optionnel)"
            value={form.email}
            onChange={handleChange}
          />
          <input
            name="address"
            placeholder="Adresse"
            value={form.address}
            onChange={handleChange}
          />
          <select name="type" value={form.type} onChange={handleChange}>
            <option value="particulier">Particulier</option>
            <option value="entreprise">Entreprise</option>
          </select>
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button type="submit" disabled={submitting}>
              {submitting ? "Sauvegarde..." : editingId ? "Mettre à jour" : "Ajouter"}
            </button>
            {editingId && (
              <button
                type="button"
                className="ghost-btn"
                onClick={() => {
                  setEditingId(null);
                  setForm(initialForm);
                }}
              >
                Annuler
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <div className="section-header">
          <h2>Répertoire clients</h2>
          <input
            type="search"
            placeholder="Rechercher par nom, téléphone, email"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ maxWidth: "320px" }}
          />
        </div>

        {loading ? (
          <p>Chargement...</p>
        ) : filteredClients.length === 0 ? (
          <p>Aucun client ne correspond à votre recherche.</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Type</th>
                  <th>Contact</th>
                  <th>Adresse</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.map((client) => (
                  <tr key={client._id}>
                    <td>{client.name}</td>
                    <td>{client.type}</td>
                    <td>
                      <div>{client.phone}</div>
                      {client.email && <small>{client.email}</small>}
                    </td>
                    <td>{client.address || "—"}</td>
                    <td>
                      <div className="table-actions">
                        <button className="ghost-btn" onClick={() => handleEdit(client)}>
                          Modifier
                        </button>
                        <button className="btn-danger" onClick={() => handleDelete(client._id)}>
                          Supprimer
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Clients;
