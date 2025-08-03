import React, { useState, useEffect } from "react";
import { auth, db } from "../services/firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { updatePassword, reauthenticateWithCredential, EmailAuthProvider } from "firebase/auth";
import "../styles/PerfilUsuario.css";

export default function PerfilUsuario() {
  const uid = auth.currentUser?.uid;
  const [usuario, setUsuario] = useState({
    nome: "",
    email: "",
    nascimento: "",
    genero: ""
  });
  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmaSenha, setConfirmaSenha] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    async function fetchUsuario() {
      if (!uid) return;
      const docRef = doc(db, "usuarios", uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setUsuario(docSnap.data());
      }
    }
    fetchUsuario();
  }, [uid]);

  const handleChange = (e) => {
    setUsuario({ ...usuario, [e.target.name]: e.target.value });
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");

    try {
      const docRef = doc(db, "usuarios", uid);
      await updateDoc(docRef, {
        nome: usuario.nome,
        nascimento: usuario.nascimento,
        genero: usuario.genero
      });
      setMsg("Perfil atualizado com sucesso.");
    } catch {
      setMsg("Erro ao atualizar perfil.");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");

    if (novaSenha !== confirmaSenha) {
      setMsg("As senhas não coincidem.");
      setLoading(false);
      return;
    }

    try {
      const credential = EmailAuthProvider.credential(auth.currentUser.email, senhaAtual);
      await reauthenticateWithCredential(auth.currentUser, credential);
      await updatePassword(auth.currentUser, novaSenha);
      setMsg("Senha atualizada com sucesso.");
      setSenhaAtual("");
      setNovaSenha("");
      setConfirmaSenha("");
    } catch {
      setMsg("Erro ao atualizar senha. Verifique a senha atual.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="perfil-usuario-container">
      <h2>Perfil do Usuário</h2>
      <form onSubmit={handleUpdateProfile} className="perfil-usuario-form">
        <label>Nome</label>
        <input
          type="text"
          name="nome"
          value={usuario.nome}
          onChange={handleChange}
          required
        />
        <label>Email</label>
        <input type="email" value={usuario.email} disabled />
        <label>Data de Nascimento</label>
        <input
          type="date"
          name="nascimento"
          value={usuario.nascimento}
          onChange={handleChange}
          required
        />
        <label>Gênero</label>
        <select name="genero" value={usuario.genero} onChange={handleChange}>
          <option value="Homem">Homem</option>
          <option value="Mulher">Mulher</option>
          <option value="Outro">Outro</option>
        </select>
        <button type="submit" disabled={loading}>
          Atualizar Perfil
        </button>
      </form>

      <h3>Alterar Senha</h3>
      <form onSubmit={handleChangePassword} className="senha-form">
        <label>Senha Atual</label>
        <input
          type="password"
          value={senhaAtual}
          onChange={(e) => setSenhaAtual(e.target.value)}
          required
        />
        <label>Nova Senha</label>
        <input
          type="password"
          value={novaSenha}
          onChange={(e) => setNovaSenha(e.target.value)}
          required
        />
        <label>Confirmar Nova Senha</label>
        <input
          type="password"
          value={confirmaSenha}
          onChange={(e) => setConfirmaSenha(e.target.value)}
          required
        />
        <button type="submit" disabled={loading}>
          Alterar Senha
        </button>
      </form>

      {msg && <p className="mensagem">{msg}</p>}
    </div>
  );
}
