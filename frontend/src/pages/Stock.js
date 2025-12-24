import React, { useCallback, useEffect, useMemo, useState } from "react";

import {
  fetchParts,
  createPart,
  updatePart,
  deletePart,
  adjustQuantity,
} from "../api/partsApi.js";

const emptyForm = {
  reference: "",
  label: "",
  quantity: "",
  price: "",
};

function Stock() {
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const loadParts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchParts(searchTerm);
      setParts(data);
    } catch (err) {
      setError(err?.response?.data?.message || "Impossible de récupérer le stock");
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    loadParts();
  }, [loadParts]);

  const totals = useMemo(() => {
    const summary = parts.reduce(
      (acc, part) => {
        const quantity = Number(part.quantity) || 0;
        const price = Number(part.price) || 0;
        return {
          quantity: acc.quantity + quantity,
          value: acc.value + quantity * price,
        };
      },
      { quantity: 0, value: 0 }
    );
    return summary;
  }, [parts]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setFeedback("");

    const payload = {
      reference: form.reference.trim(),
      label: form.label.trim(),
      quantity: Number(form.quantity) || 0,
      price: Number(form.price) || 0,
    };

    if (!payload.reference || !payload.label) {
      setError("Référence et libellé sont requis.");
      return;
    }

    if (payload.quantity < 0 || payload.price < 0) {
      setError("Les valeurs numériques doivent être positives.");
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await updatePart(editingId, payload);
        setFeedback("Pièce mise à jour avec succès.");
      } else {
        await createPart(payload);
        setFeedback("Pièce ajoutée avec succès.");
      }
      resetForm();
      await loadParts();
    } catch (err) {
      setError(err?.response?.data?.message || "Échec de l'enregistrement de la pièce.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (part) => {
    setEditingId(part._id);
    setForm({
      reference: part.reference || "",
      label: part.label || "",
      quantity: String(part.quantity ?? ""),
      price: String(part.price ?? ""),
    });
  };

  const handleDelete = async (part) => {
    if (!window.confirm(`Supprimer ${part.label} ?`)) {
      return;
    }
    setError("");
    setFeedback("");
    try {
      await deletePart(part._id);
      if (editingId === part._id) {
        resetForm();
      }
      setFeedback("Pièce supprimée.");
      await loadParts();
    } catch (err) {
      setError(err?.response?.data?.message || "Impossible de supprimer la pièce.");
    }
  };

  const handleAdjustQuantity = async (part, delta) => {
    setError("");
    setFeedback("");
    try {
      await adjustQuantity(part._id, delta);
      setFeedback("Stock mis à jour.");
      await loadParts();
    } catch (err) {
      setError(err?.response?.data?.message || "Impossible de mettre à jour le stock.");
    }
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    setSearchTerm(searchInput.trim());
  };

  const handleResetSearch = () => {
    setSearchInput("");
    setSearchTerm("");
  };

  return (
    <div className="stock">
      <h1>📦 Stock</h1>

      <section className="stock-form">
        <h2>{editingId ? "Modifier une pièce" : "Ajouter une pièce"}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <label>
              Référence
              <input
                name="reference"
                value={form.reference}
                onChange={handleInputChange}
                placeholder="RAD-001"
                required
              />
            </label>
            <label>
              Libellé
              <input
                name="label"
                value={form.label}
                onChange={handleInputChange}
                placeholder="Écran iPhone 14"
                required
              />
            </label>
          </div>
          <div className="form-row">
            <label>
              Quantité
              <input
                name="quantity"
                type="number"
                min="0"
                step="1"
                value={form.quantity}
                onChange={handleInputChange}
              />
            </label>
            <label>
              Prix unitaire (TND)
              <input
                name="price"
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={handleInputChange}
              />
            </label>
          </div>
          <div className="form-actions">
            <button type="submit" disabled={saving}>
              {editingId ? "Mettre à jour" : "Ajouter"}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} disabled={saving}>
                Annuler
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="stock-search">
        <form onSubmit={handleSearchSubmit}>
          <input
            placeholder="Filtrer par référence ou libellé"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
          <button type="submit">Rechercher</button>
          <button type="button" onClick={handleResetSearch}>
            Réinitialiser
          </button>
        </form>
      </section>

      {error && <p className="text-error">{error}</p>}
      {feedback && <p className="text-success">{feedback}</p>}

      <section className="stock-summary">
        <p>Total pièces en stock: {totals.quantity}</p>
        <p>Valeur théorique: {totals.value.toFixed(2)} TND</p>
      </section>

      {loading ? (
        <div>Chargement...</div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Référence</th>
              <th>Libellé</th>
              <th>Quantité</th>
              <th>Prix (TND)</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {parts.map((part) => (
              <tr key={part._id}>
                <td>{part.reference}</td>
                <td>{part.label}</td>
                <td>{part.quantity}</td>
                <td>{Number(part.price || 0).toFixed(2)}</td>
                <td className="actions">
                  <button type="button" onClick={() => handleAdjustQuantity(part, -1)}>
                    -1
                  </button>
                  <button type="button" onClick={() => handleAdjustQuantity(part, 1)}>
                    +1
                  </button>
                  <button type="button" onClick={() => handleEdit(part)}>
                    Modifier
                  </button>
                  <button type="button" onClick={() => handleDelete(part)}>
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
            {parts.length === 0 && !loading && (
              <tr>
                <td colSpan="5" style={{ textAlign: "center" }}>
                  Aucun article correspondant.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Stock;
