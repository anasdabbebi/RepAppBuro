import React, { useEffect, useState } from "react";
import { fetchClients } from "../../api/clientsApi";
import { fetchTechnicians } from "../../api/usersApi";

const initialForm = {
  clientId: "000000000000000000000000",
  clientName: "",
  clientPhone: "",
  clientAddress: "",
  deviceBrand: "",
  deviceModel: "",
  deviceSerial: "",
  failureSymptoms: "",
  depositDate: "",
  expectedReturnDate: "",
  technicianId: "",
};

function RepairForm({ onSubmit }) {
  const [form, setForm] = useState(initialForm);
  const [clients, setClients] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingTechs, setLoadingTechs] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Clients d'abord
      const clientsData = await fetchClients();
      setClients(clientsData || []);

      // Techniciens ensuite
      console.log("🔄 Chargement techniciens...");
      const techsData = await fetchTechnicians();
      console.log("✅ Techniciens chargés:", techsData);
      setTechnicians(techsData || []);
    } catch (err) {
      console.error("❌ Erreur chargement:", err);
    } finally {
      setLoadingTechs(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectClient = (e) => {
    const value = e.target.value;
    const selected = clients.find((c) => c._id === value);
    setForm((prev) => ({
      ...prev,
      clientId: value,
      clientName: selected ? selected.name : "",
      clientPhone: selected ? selected.phone || "" : "",
      clientAddress: selected ? selected.address || "" : "",
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.technicianId) {
      alert("❌ Sélectionnez un technicien obligatoire");
      return;
    }

    if (
      !form.clientName ||
      !form.clientPhone ||
      !form.deviceBrand ||
      !form.deviceModel
    ) {
      alert("❌ Remplissez tous les champs obligatoires *");
      return;
    }

    setLoading(true);
    try {
      await onSubmit(form);
      setForm(initialForm);
      alert("✅ Fiche créée !");
    } catch (err) {
      console.error("Erreur:", err);
      alert("❌ Erreur création");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => (dateStr ? dateStr.slice(0, 10) : "");

  return (
    <form onSubmit={handleSubmit} className="repair-form">
      <fieldset>
        <legend>👤 Client</legend>
        <label>
          Client existant
          <select onChange={handleSelectClient} value={form.clientId}>
            <option value="000000000000000000000000">— Nouveau client —</option>
            {clients.map((client) => (
              <option key={client._id} value={client._id}>
                {client.name} ({client.phone})
              </option>
            ))}
          </select>
        </label>
        <label>
          Nom *
          <input
            name="clientName"
            value={form.clientName}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Téléphone *
          <input
            name="clientPhone"
            type="tel"
            value={form.clientPhone}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Adresse
          <input
            name="clientAddress"
            value={form.clientAddress}
            onChange={handleChange}
          />
        </label>
      </fieldset>

      <fieldset>
        <legend>🔧 Assignation</legend>
        <label>
          Technicien * (Obligatoire)
          <select
            name="technicianId"
            value={form.technicianId}
            onChange={handleChange}
            required
            disabled={loadingTechs}
          >
            <option value="">
              {loadingTechs
                ? "🔄 Chargement techniciens..."
                : "— Sélectionner technicien —"}
            </option>
            {technicians.map((tech) => (
              <option key={tech._id} value={tech._id}>
                👨‍🔧 {tech.name}
              </option>
            ))}
          </select>
          {technicians.length === 0 && !loadingTechs && (
            <small style={{ color: "red" }}>
              ⚠️ Aucun technicien trouvé. Créer-en un dans "Utilisateurs"
            </small>
          )}
        </label>
      </fieldset>

      <fieldset>
        <legend>📱 Appareil</legend>
        <label>
          Marque *
          <input
            name="deviceBrand"
            value={form.deviceBrand}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Modèle *
          <input
            name="deviceModel"
            value={form.deviceModel}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          N° Série
          <input
            name="deviceSerial"
            value={form.deviceSerial}
            onChange={handleChange}
          />
        </label>
        <label>
          Symptômes
          <textarea
            name="failureSymptoms"
            value={form.failureSymptoms}
            onChange={handleChange}
            rows="3"
          />
        </label>
      </fieldset>

      <fieldset>
        <legend>📅 Dates</legend>
        <label>
          Date dépôt *
          <input
            type="date"
            name="depositDate"
            value={formatDate(form.depositDate)}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Retour prévu *
          <input
            type="date"
            name="expectedReturnDate"
            value={formatDate(form.expectedReturnDate)}
            onChange={handleChange}
            required
          />
        </label>
      </fieldset>

      <button type="submit" disabled={loading || loadingTechs}>
        {loading ? "⏳ Création..." : "✅ Créer Fiche Réparation"}
      </button>
    </form>
  );
}

export default RepairForm;
