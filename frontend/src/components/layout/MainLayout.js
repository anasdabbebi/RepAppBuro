import React from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.js";

function MainLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="layout">
      <nav className="sidebar">
        <div className="sidebar-header">
          <h2>🔧 RepAppBuro</h2>
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
            📊 Dashboard
          </NavLink>
          <NavLink to="/clients" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
            👥 Clients
          </NavLink>
          <NavLink to="/reparations" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
            🔧 Reparations
          </NavLink>
          <NavLink to="/stock" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
            📦 Stock
          </NavLink>
          <NavLink to="/facturation" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
            💰 Facturation
          </NavLink>
          <NavLink to="/suivi" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
            🔍 Suivi Public
          </NavLink>
          {(user?.role === "ADMIN" || user?.role === "RESP") && (
            <NavLink to="/users" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
              👨‍💼 Utilisateurs
            </NavLink>
          )}
        </nav>

        <div className="user-info">
          <p>
            <strong>{user?.username || "Admin"}</strong>
          </p>
          <p>{user?.role || "RSC"}</p>
          <button onClick={handleLogout} className="logout-btn">
            🚪 Déconnexion
          </button>
        </div>
      </nav>

      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}

export default MainLayout;
