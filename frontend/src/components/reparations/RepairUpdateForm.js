import React, { useEffect, useState } from "react";

const STATUS = ["Déposé", "En cours", "Terminé", "Rendu au client"];

function RepairUpdateForm({ repair, onSubmit }) {
  const [form, setForm] = useState(repair);

  useEffect(() => {
    setForm(repair);
  }, [repair]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form className="card repair-form" onSubmit={handleSubmit} style={{ marginTop: "1rem" }}>
      <h2>Mise à jour atelier</h2>

      <fieldset>
        <legend>Informations techniques</legend>

        <label>
          Technicien
          <input
            type="text"
            name="technician"
            value={form.technician || ""}
            onChange={handleChange}
          />
        </label>

        <label>
          Date de fin de réparation
          <input
            type="date"
            name="endDate"
            value={form.endDate || ""}
            onChange={handleChange}
          />
        </label>

        <label>
          Pièces utilisées
          <textarea
            name="usedParts"
            value={form.usedParts || ""}
            onChange={handleChange}
            rows={3}
            placeholder="Référence des pièces, quantités..."
          />
        </label>

        <label>
          Temps de main d&apos;œuvre (heures)
          <input
            type="number"
            step="0.1"
            name="laborTime"
            value={form.laborTime || ""}
            onChange={handleChange}
          />
        </label>

        <label>
          Commentaire technique
          <textarea
            name="technicalComment"
            value={form.technicalComment || ""}
            onChange={handleChange}
            rows={3}
          />
        </label>

        <label>
          <input
            type="checkbox"
            name="irreparable"
            checked={!!form.irreparable}
            onChange={handleChange}
          />
          Appareil irréparable
        </label>
      </fieldset>

      <fieldset>
        <legend>Statut</legend>
        <label>
          Statut de la réparation
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            {STATUS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </fieldset>

      <button type="submit">Enregistrer la mise à jour</button>
    </form>
  );
}

export default RepairUpdateForm;
