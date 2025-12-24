import React from "react";

function RepairList({ items, onSelect, currentUserRole }) {
  const canEdit =
    Boolean(onSelect) &&
    Boolean(currentUserRole) &&
    ["RSC", "TECH", "RESP", "ADMIN"].includes(currentUserRole);

  if (!items.length) {
    return <p>Aucune fiche de réparation pour le moment.</p>;
  }

  return (
    <div className="repair-list card">
      <h2>Fiches de réparation</h2>
      <table>
        <thead>
          <tr>
            <th>Client</th>
            <th>Téléphone</th>
            <th>Appareil</th>
            <th>Statut</th>
            <th>Date dépôt</th>
            <th>Date remise prévue</th>
            {canEdit && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((rep) => (
            <tr key={rep.id}>
              <td>{rep.clientName}</td>
              <td>{rep.clientPhone}</td>
              <td>
                {rep.deviceBrand} {rep.deviceModel}
              </td>
              <td>{rep.status}</td>
              <td>{rep.depositDate}</td>
              <td>{rep.expectedReturnDate}</td>
              {canEdit && (
                <td>
                  <button onClick={() => onSelect(rep)}>Mettre à jour</button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default RepairList;
