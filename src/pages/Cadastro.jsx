import React, { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../services/firebase";
import { useNavigate } from "react-router-dom";
import "../styles/Cadastro.css";

export default function Cadastro() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [tipo, setTipo] = useState("usuario");
  const [nascimento, setNascimento] = useState("");
  const [genero, setGenero] = useState("Outro");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const idade = calcularIdade(nascimento);
    if (idade < 18 || idade > 120) return;

    try {
      const credenciais = await createUserWithEmailAndPassword(auth, email, senha);
      const uid = credenciais.user.uid;
      await setDoc(doc(db, "usuarios", uid), {
        nome,
        email,
        tipo,
        nascimento,
        genero
      });

      if (tipo === "empresa") {
        navigate("/perfil-empresa");
      } else {
        navigate("/perfil-usuario");
      }
    } catch (error) {
      console.error("Erro ao cadastrar:", error);
    }
  };

  const calcularIdade = (data) => {
    const hoje = new Date();
    const nasc = new Date(data);
    let idade = hoje.getFullYear() - nasc.getFullYear();
    const m = hoje.getMonth() - nasc.getMonth();
    if (m < 0 || (m === 0 && hoje.getDate() < nasc.getDate())) idade--;
    return idade;
  };

  return (
    <div className="cadastro-container">
      <h2>Cadastro</h2>
      <form onSubmit={handleSubmit} className="cadastro-form">
        <label>Nome</label>
        <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} required />
        <label>Email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label>Senha</label>
        <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required />
        <label>Data de Nascimento</label>
        <input type="date" value={nascimento} onChange={(e) => setNascimento(e.target.value)} required />
        <label>Gênero</label>
        <select value={genero} onChange={(e) => setGenero(e.target.value)}>
          <option value="Homem">Homem</option>
          <option value="Mulher">Mulher</option>
          <option value="Outro">Outro</option>
        </select>
        <label>Tipo de Conta</label>
        <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
          <option value="usuario">Usuário</option>
          <option value="empresa">Empresa</option>
        </select>
        <button type="submit">Cadastrar</button>
      </form>
    </div>
  );
}