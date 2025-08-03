import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Home from "../pages/Home";
import Login from "../pages/Login";
import Cadastro from "../pages/Cadastro";
import Mapa from "../pages/Mapa";
import Empresas from "../pages/Empresas";
import PerfilEmpresa from "../pages/PerfilEmpresa";
import PerfilUsuario from "../pages/PerfilUsuario";
import Admin from "../pages/Admin";
import { useAuth } from "../contexts/AuthContext";

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <div>Carregando...</div>;

  return user ? children : <Navigate to="/login" replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/cadastro" element={<Cadastro />} />
      <Route path="/mapa" element={<Mapa />} />
      <Route path="/empresas" element={<Empresas />} />
      <Route
        path="/perfilempresa"
        element={
          <PrivateRoute>
            <PerfilEmpresa />
          </PrivateRoute>
        }
      />
      <Route
        path="/perfilusuario"
        element={
          <PrivateRoute>
            <PerfilUsuario />
          </PrivateRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <PrivateRoute>
            <Admin />
          </PrivateRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
