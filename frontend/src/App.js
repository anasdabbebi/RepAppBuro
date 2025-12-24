import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext.js";
import MainLayout from "./components/layout/MainLayout.js";
import Login from "./pages/Login.js";
import Dashboard from "./pages/Dashboard.js";
import Clients from "./pages/Clients.js";
import Reparations from "./pages/Reparations.js";
import Stock from "./pages/Stock.js";
import Facturation from "./pages/Facturation.js";
import PublicTracking from "./pages/PublicTracking.js";
import UsersAdmin from "./pages/UsersAdmin.js";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading">Chargement...</div>;
  return user ? children : <Navigate to="/login" />;
}

function PublicRoute({ children }) {
  const { user } = useAuth();
  return user ? <Navigate to="/" /> : children;
}

function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route path="/tracking" element={<PublicTracking isStandalone />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="clients" element={<Clients />} />
        <Route path="reparations" element={<Reparations />} />
        <Route path="stock" element={<Stock />} />
        <Route path="facturation" element={<Facturation />} />
        <Route path="suivi" element={<PublicTracking />} />
        <Route path="users" element={<UsersAdmin />} />
      </Route>
    </Routes>
  );
}

export default App;
