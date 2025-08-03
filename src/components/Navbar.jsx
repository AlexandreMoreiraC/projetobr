import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import "../styles/Navbar.css";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Erro ao sair:", error);
    }
  };

  return (
    <nav className="navbar">
      <ul>
        <li>
          <NavLink to="/" className={({ isActive }) => (isActive ? "active" : "")}>
            Home
          </NavLink>
        </li>

        {!user && (
          <>
            <li>
              <NavLink to="/login" className={({ isActive }) => (isActive ? "active" : "")}>
                Login
              </NavLink>
            </li>
            <li>
              <NavLink to="/cadastro" className={({ isActive }) => (isActive ? "active" : "")}>
                Cadastro
              </NavLink>
            </li>
          </>
        )}

        <li>
          <NavLink to="/mapa" className={({ isActive }) => (isActive ? "active" : "")}>
            Mapa
          </NavLink>
        </li>

        <li>
          <NavLink to="/empresas" className={({ isActive }) => (isActive ? "active" : "")}>
            Empresas
          </NavLink>
        </li>

        {user && user.tipo === "empresa" && (
          <li>
            <NavLink to="/perfilempresa" className={({ isActive }) => (isActive ? "active" : "")}>
              Perfil Empresa
            </NavLink>
          </li>
        )}

        {user && user.tipo === "usuario" && (
          <li>
            <NavLink to="/perfilusuario" className={({ isActive }) => (isActive ? "active" : "")}>
              Perfil Usuário
            </NavLink>
          </li>
        )}

        {user && user.isAdmin && (
          <li>
            <NavLink to="/admin" className={({ isActive }) => (isActive ? "active" : "")}>
              Admin
            </NavLink>
          </li>
        )}

        {user && (
          <li>
            <button onClick={handleLogout} className="logout-button">
              Sair
            </button>
          </li>
        )}
      </ul>
    </nav>
  );
}
