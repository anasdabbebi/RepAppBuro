import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await login(form);
      navigate("/");
    } catch (err) {
      const apiMessage = err?.response?.data?.message;
      setError(apiMessage || err?.message || "Connexion echouee");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>🔐 Connexion</h1>

        {error && <div className="error-message">❌ {error}</div>}

        <p className="login-hint">
          Identifiants par défaut : admin1/password, resp1/password, tech1/password. Les comptes
          créés dans l'onglet Utilisateurs utilisent le mot de passe que vous avez saisi.
        </p>

        <form onSubmit={handleSubmit}>
          <label>
            Username
            <input
              name="username"
              type="text"
              value={form.username}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </label>

          <label>
            Mot de passe
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </label>

          <button type="submit" disabled={loading}>
            {loading ? "⏳ Connexion..." : "✅ Se connecter"}
          </button>
        </form>

        <div className="login-footer">
          <Link to="/tracking">👤 Client ? Suivez votre reparation</Link>
        </div>
      </div>
    </div>
  );
}

export default Login;
