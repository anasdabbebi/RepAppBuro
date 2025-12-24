import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Clients from "../pages/Clients";
import Reparations from "../pages/Reparations"; 
import Stock from "../pages/Stock";
import Facturation from "../pages/Facturation";
import UsersAdmin from "../pages/UsersAdmin";
import PublicTracking from "../pages/PublicTracking";
import { useAuth } from "../context/AuthContext";

function PrivateRoute({ children, allowedRoles }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Partie publique client */}
      <Route path="/suivi" element={<PublicTracking />} />

      {/* Auth interne */}
      <Route path="/login" element={<Login />} />

      {/* Tableau de bord commun (tous les employés) */}
      <Route
        path="/"
        element={
          <PrivateRoute allowedRoles={["RSC", "TECH", "RESP", "ADMIN"]}>
            <Dashboard />
          </PrivateRoute>
        }
      />

      {/* RSC : clients + fiches */}
      <Route
        path="/clients"
        element={
          <PrivateRoute allowedRoles={["RSC", "RESP", "ADMIN"]}>
            <Clients />
          </PrivateRoute>
        }
      />

      {/* RSC + Techniciens + Responsable + Admin : réparations */}
      <Route
        path="/reparations"
        element={
          <PrivateRoute allowedRoles={["RSC", "TECH", "RESP", "ADMIN"]}>
            <Reparations />
          </PrivateRoute>
        }
      />

      {/* Responsable + Admin : stock */}
      <Route
        path="/stock"
        element={
          <PrivateRoute allowedRoles={["RESP", "ADMIN"]}>
            <Stock />
          </PrivateRoute>
        }
      />

      {/* Responsable + Admin : facturation */}
      <Route
        path="/facturation"
        element={
          <PrivateRoute allowedRoles={["RESP", "ADMIN"]}>
            <Facturation />
          </PrivateRoute>
        }
      />

      {/* Administrateur : gestion des utilisateurs */}
      <Route
        path="/utilisateurs"
        element={
          <PrivateRoute allowedRoles={["ADMIN"]}>
            <UsersAdmin />
          </PrivateRoute>
        }
      />

      {/* fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;
