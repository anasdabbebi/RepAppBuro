import React, { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.js";
import {
  createUser,
  deleteUser as deleteUserApi,
  fetchUsers,
} from "../api/usersApi.js";

const initialForm = {
  name: "",
  email: "",
  username: "",
  password: "",
  role: "TECH",
};

const getUserId = (user) => user?._id || user?.id;

function UsersAdmin() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isAdmin = user?.role === "ADMIN";

  const loadUsers = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const data = await fetchUsers();
      setUsers(data);
      setError("");
    } catch (err) {
      setError(err?.response?.data?.message || "Impossible de charger les utilisateurs.");
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    loadUsers();
  }, [user, isAdmin, loadUsers]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!isAdmin) return;
    setSubmitting(true);
    setError("");
    try {
      const created = await createUser(form);
      if (created) {
        setUsers((prev) => [created, ...prev]);
        setForm(initialForm);
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Création impossible.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!isAdmin) return;
    if (!window.confirm("Supprimer cet utilisateur ?")) return;
    try {
      await deleteUserApi(id);
      setUsers((prev) => prev.filter((item) => getUserId(item) !== id));
    } catch (err) {
      setError(err?.response?.data?.message || "Suppression impossible.");
    }
  };

  if (!user) {
    return (
      <div className="users-admin">
        <p>Connectez-vous pour gérer les utilisateurs.</p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="users-admin">
        <div className="error-message">
          Votre rôle ne permet pas de gérer les comptes utilisateurs.
        </div>
      </div>
    );
  }

  if (loading) {
    return <div className="loading">Chargement des utilisateurs...</div>;
  }

  return (
    <div className="users-admin">
      <h1>👨‍💼 Utilisateurs</h1>

      {error && <div className="error-message">{error}</div>}

      <form className="form-section" onSubmit={handleSubmit}>
        <input
          name="name"
          placeholder="Nom complet"
          value={form.name}
          onChange={handleChange}
          required
        />
        <input
          type="email"
          name="email"
          placeholder="Email professionnel"
          value={form.email}
          onChange={handleChange}
          required
        />
        <input
          name="username"
          placeholder="Identifiant de connexion"
          value={form.username}
          onChange={handleChange}
          required
        />
        <input
          type="password"
          name="password"
          placeholder="Mot de passe initial"
          value={form.password}
          onChange={handleChange}
          required
        />
        <select name="role" value={form.role} onChange={handleChange}>
          <option value="TECH">Technicien</option>
          <option value="RSC">Service client</option>
          <option value="RESP">Responsable</option>
          <option value="ADMIN">Administrateur</option>
        </select>
        <button type="submit" disabled={submitting}>
          {submitting ? "Ajout..." : "Ajouter"}
        </button>
      </form>

      <table>
        <thead>
          <tr>
            <th>Nom</th>
            <th>Email</th>
            <th>Username</th>
            <th>Rôle</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((item) => (
            <tr key={getUserId(item)}>
              <td>{item.name}</td>
              <td>{item.email}</td>
              <td>{item.username}</td>
              <td>{item.role}</td>
              <td>
                <button onClick={() => handleDelete(getUserId(item))}>Supprimer</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default UsersAdmin;
