import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "../context/AuthContext.js";
import { fetchRepairs } from "../api/repairsApi.js";
import {
  createInvoice,
  deleteInvoice,
  fetchInvoices,
  updateInvoice,
} from "../api/facturationApi.js";

const TVA_RATE = 0.2;
const ALLOWED_ROLES = ["RESP", "ADMIN"];

function computeTotals(repair) {
  const parts = Number(repair.partsCost || 0);
  const laborTotal = Number(repair.laborHours || 0) * Number(repair.laborRate || 0);
  const subTotal = parts + laborTotal;
  const tva = subTotal * TVA_RATE;
  const totalTTC = subTotal + tva;
  return { parts, laborTotal, subTotal, tva, totalTTC };
}

function Facturation() {
  const { user } = useAuth();
  const role = user?.role;
  const currentUserId = user?.id || user?._id || user?.username || "";
  const isAdmin = role === "ADMIN";
  const [repairs, setRepairs] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loadingRepairs, setLoadingRepairs] = useState(true);
  const [loadingInvoices, setLoadingInvoices] = useState(true);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);
  const [forbidden, setForbidden] = useState(false);
  const [ownerFilter, setOwnerFilter] = useState(isAdmin ? "all" : currentUserId);

  const canManage = ALLOWED_ROLES.includes(role);

  useEffect(() => {
    if (!user) return;
    setOwnerFilter(isAdmin ? "all" : currentUserId);
  }, [user, isAdmin, currentUserId]);

  const loadRepairs = useCallback(async () => {
    if (!canManage) return;
    setLoadingRepairs(true);
    try {
      const data = await fetchRepairs();
      setRepairs(data);
    } catch (err) {
      setError(err?.response?.data?.error || "Chargement réparations impossible");
    } finally {
      setLoadingRepairs(false);
    }
  }, [canManage]);

  const loadInvoices = useCallback(
    async (filterValue) => {
      if (!canManage) return;
      const effectiveFilter =
        filterValue ?? (isAdmin ? "all" : currentUserId || "");
      if (!effectiveFilter && !isAdmin) return;
      setLoadingInvoices(true);
      try {
        const params =
          effectiveFilter && effectiveFilter !== "all"
            ? { userId: effectiveFilter }
            : {};
        const data = await fetchInvoices(params);
        setInvoices(data);
      } catch (err) {
        setError(
          err?.response?.data?.message || "Chargement factures impossible"
        );
      } finally {
        setLoadingInvoices(false);
      }
    },
    [canManage, currentUserId, isAdmin]
  );

  useEffect(() => {
    if (!user) return;
    if (!canManage) {
      setForbidden(true);
      setLoadingRepairs(false);
      setLoadingInvoices(false);
      setRepairs([]);
      setInvoices([]);
      return;
    }
    setForbidden(false);
    loadRepairs();
  }, [user, canManage, loadRepairs]);

  useEffect(() => {
    if (!user || !canManage) return;
    const filterValue = ownerFilter || (isAdmin ? "all" : currentUserId);
    if (!filterValue && !isAdmin) return;
    loadInvoices(filterValue);
  }, [user, canManage, ownerFilter, loadInvoices, isAdmin, currentUserId]);

  const billableRepairs = useMemo(
    () =>
      repairs.filter(
        (repair) =>
          repair.status === "A_FACTURER" &&
          (Number(repair.partsCost || 0) > 0 || Number(repair.laborHours || 0) > 0)
      ),
    [repairs]
  );

  const ownerOptions = useMemo(() => {
    const map = new Map();
    invoices.forEach((invoice) => {
      if (!invoice?.createdBy) return;
      if (!map.has(invoice.createdBy)) {
        map.set(invoice.createdBy, invoice.createdByName || invoice.createdBy);
      }
    });
    if (currentUserId && !map.has(currentUserId)) {
      const label = user?.fullName || user?.name || user?.username || currentUserId;
      map.set(currentUserId, label);
    }
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }));
  }, [invoices, currentUserId, user]);

  const handleSelect = (repair) => {
    setSelected(repair);
  };

  const handleRefresh = () => {
    setError("");
    loadRepairs();
    const filterValue = ownerFilter || (isAdmin ? "all" : currentUserId);
    loadInvoices(filterValue);
  };

  const handleCreateInvoice = async () => {
    if (!selected) return;
    setProcessing(true);
    setError("");
    try {
      const invoice = await createInvoice({ repairId: selected._id });
      setInvoices((prev) => [invoice, ...prev]);
      await loadRepairs();
      setSelected(null);
      const filterValue = ownerFilter || (isAdmin ? "all" : currentUserId);
      await loadInvoices(filterValue);
    } catch (err) {
      setError(err?.response?.data?.message || "Création facture impossible");
    } finally {
      setProcessing(false);
    }
  };

  const handleTogglePaid = async (invoice) => {
    try {
      const updated = await updateInvoice(invoice._id, { paid: !invoice.paid });
      setInvoices((prev) => prev.map((item) => (item._id === updated._id ? updated : item)));
    } catch (err) {
      setError(err?.response?.data?.message || "Mise à jour impossible");
    }
  };

  const handleDeleteInvoice = async (invoiceId) => {
    if (!window.confirm("Supprimer cette facture ?")) return;
    try {
      await deleteInvoice(invoiceId);
      setInvoices((prev) => prev.filter((item) => item._id !== invoiceId));
      await loadRepairs();
      const filterValue = ownerFilter || (isAdmin ? "all" : currentUserId);
      await loadInvoices(filterValue);
    } catch (err) {
      setError(err?.response?.data?.message || "Suppression impossible");
    }
  };

  if (!user) {
    return <div className="facturation">Connectez-vous pour gérer la facturation.</div>;
  }

  if (forbidden) {
    return (
      <div className="facturation">
        <div className="error-message">
          L'accès à la facturation est réservé aux responsables.
        </div>
      </div>
    );
  }

  return (
    <div className="facturation">
      <div className="page-header">
        <div>
          <h1>💰 Facturation</h1>
          <p className="muted">Générez, suivez et clôturez vos factures.</p>
        </div>
        <button className="ghost-btn" onClick={handleRefresh}>
          Rafraîchir
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <section className="card">
        <div className="section-header">
          <h2>Réparations à facturer</h2>
          <span>{billableRepairs.length} tickets</span>
        </div>
        {loadingRepairs ? (
          <p>Chargement...</p>
        ) : billableRepairs.length === 0 ? (
          <p>Aucune réparation prête à être facturée.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Client</th>
                <th>Pièces (TND)</th>
                <th>MO (h)</th>
                <th>Tarif (TND)</th>
                <th>Total HT</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {billableRepairs.map((repair) => {
                const { subTotal } = computeTotals(repair);
                return (
                  <tr key={repair._id}>
                    <td>{repair.ticketNumber}</td>
                    <td>{repair.clientName}</td>
                    <td>{Number(repair.partsCost || 0).toFixed(2)}</td>
                    <td>{Number(repair.laborHours || 0).toFixed(1)}</td>
                    <td>{Number(repair.laborRate || 0).toFixed(2)}</td>
                    <td>{subTotal.toFixed(2)}</td>
                    <td>
                      <button className="ghost-btn" onClick={() => handleSelect(repair)}>
                        Générer
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>

      {selected && (
        <InvoicePreview
          repair={selected}
          onGenerate={handleCreateInvoice}
          processing={processing}
          creatorName={user?.fullName || user?.name || user?.username}
        />
      )}

      <section className="card" style={{ marginTop: "1.5rem" }}>
        <div className="section-header">
          <h2>Factures générées</h2>
          <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
            {isAdmin && (
              <select
                value={ownerFilter || "all"}
                onChange={(event) => setOwnerFilter(event.target.value)}
              >
                <option value="all">Tous les responsables</option>
                {ownerOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            )}
            <span>{invoices.length}</span>
          </div>
        </div>
        {loadingInvoices ? (
          <p>Chargement...</p>
        ) : invoices.length === 0 ? (
          <p>Aucune facture enregistrée.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Client</th>
                <th>Total HT</th>
                <th>TVA</th>
                <th>Total TTC</th>
                <th>Responsable</th>
                <th>État</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice._id}>
                  <td>{invoice.ticketNumber}</td>
                  <td>{invoice.clientName}</td>
                  <td>{Number(invoice.totalHT || 0).toFixed(2)} TND</td>
                  <td>{Number(invoice.tva || 0).toFixed(2)} TND</td>
                  <td>{Number(invoice.totalTTC || 0).toFixed(2)} TND</td>
                  <td>{invoice.createdByName || invoice.createdBy || "—"}</td>
                  <td>
                    <span className={`status-pill ${invoice.paid ? "status-success" : "status-warning"}`}>
                      {invoice.paid ? "Payée" : "En attente"}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button className="ghost-btn" onClick={() => handleTogglePaid(invoice)}>
                        {invoice.paid ? "Marquer impayée" : "Marquer payée"}
                      </button>
                      <button className="btn-danger" onClick={() => handleDeleteInvoice(invoice._id)}>
                        Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

function InvoicePreview({ repair, onGenerate, processing, creatorName }) {
  const { parts, laborTotal, subTotal, tva, totalTTC } = computeTotals(repair);
  return (
    <div className="card" style={{ marginTop: "1.5rem" }}>
      <h2>Prévisualisation facture</h2>
      <p>
        <strong>Ticket :</strong> {repair.ticketNumber}
      </p>
      <p>
        <strong>Client :</strong> {repair.clientName}
      </p>
      <p>
        <strong>Appareil :</strong> {repair.deviceBrand} {repair.deviceModel}
      </p>
      {creatorName && (
        <p>
          <strong>Responsable :</strong> {creatorName}
        </p>
      )}

      <table style={{ marginTop: "1rem" }}>
        <thead>
          <tr>
            <th>Libellé</th>
            <th>Montant</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Pièces</td>
            <td>{parts.toFixed(2)} TND</td>
          </tr>
          <tr>
            <td>
              Main d'oeuvre ({Number(repair.laborHours || 0).toFixed(1)} h × {Number(repair.laborRate || 0).toFixed(2)} TND)
            </td>
            <td>{laborTotal.toFixed(2)} TND</td>
          </tr>
          <tr>
            <td>Sous-total HT</td>
            <td>{subTotal.toFixed(2)} TND</td>
          </tr>
          <tr>
            <td>TVA ({(TVA_RATE * 100).toFixed(0)} %)</td>
            <td>{tva.toFixed(2)} TND</td>
          </tr>
          <tr>
            <td>
              <strong>Total TTC</strong>
            </td>
            <td>
              <strong>{totalTTC.toFixed(2)} TND</strong>
            </td>
          </tr>
        </tbody>
      </table>

      <div style={{ marginTop: "1.25rem", display: "flex", gap: "0.75rem" }}>
        <button onClick={onGenerate} disabled={processing}>
          {processing ? "Génération..." : "Créer la facture"}
        </button>
        <button className="ghost-btn" onClick={() => window.print()}>
          Imprimer
        </button>
      </div>
    </div>
  );
}

export default Facturation;
