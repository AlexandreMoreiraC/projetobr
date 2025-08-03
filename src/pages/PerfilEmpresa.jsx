import React, { useState, useEffect, useRef } from "react";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "../services/firebase";
import { useNavigate } from "react-router-dom";
import "../styles/PerfilEmpresa.css";
import L from "leaflet";
import "leaflet-control-geocoder";
import "leaflet-control-geocoder/dist/Control.Geocoder.css";

const CLOUD_NAME = "dxsdzu7uc";
const UPLOAD_PRESET = "unsigned_preset";

export default function PerfilEmpresa() {
  const navigate = useNavigate();
  const uid = auth.currentUser?.uid;
  const [empresa, setEmpresa] = useState({
    nome: "",
    descricao: "",
    endereco: "",
    telefone: "",
    horario: "",
    categoria: "",
    fotos: [],
    lat: null,
    lng: null,
  });
  const [fotoUpload, setFotoUpload] = useState(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef();

  useEffect(() => {
    if (!uid) {
      navigate("/login");
      return;
    }
    async function fetchEmpresa() {
      const docRef = doc(db, "empresas", uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setEmpresa(docSnap.data());
      }
    }
    fetchEmpresa();
  }, [uid, navigate]);

  useEffect(() => {
    if (!inputRef.current) return;
    const geocoder = L.Control.Geocoder.nominatim();
    let timeout = null;

    const handleInput = (e) => {
      const query = e.target.value;
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        geocoder.geocode(query, (results) => {
          const list = document.getElementById("sugestoes-endereco");
          list.innerHTML = "";
          results.forEach((r) => {
            const li = document.createElement("li");
            li.textContent = r.name;
            li.onclick = () => {
              setEmpresa((prev) => ({
                ...prev,
                endereco: r.name,
                lat: r.center.lat,
                lng: r.center.lng,
              }));
              list.innerHTML = "";
            };
            list.appendChild(li);
          });
        });
      }, 500);
    };

    inputRef.current.addEventListener("input", handleInput);
    return () => inputRef.current?.removeEventListener("input", handleInput);
  }, []);

  const handleChange = (e) => {
    setEmpresa({ ...empresa, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setFotoUpload(e.target.files[0]);
    }
  };

  const uploadFotoCloudinary = async () => {
    if (!fotoUpload) return null;
    const url = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/upload`;
    const formData = new FormData();
    formData.append("file", fotoUpload);
    formData.append("upload_preset", UPLOAD_PRESET);
    const response = await fetch(url, { method: "POST", body: formData });
    const data = await response.json();
    return data.secure_url || null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let fotosAtualizadas = empresa.fotos || [];
      if (fotoUpload) {
        const url = await uploadFotoCloudinary();
        if (url) fotosAtualizadas = [...fotosAtualizadas, url];
      }
      const docRef = doc(db, "empresas", uid);
      const dadosParaSalvar = { ...empresa, fotos: fotosAtualizadas };
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        await updateDoc(docRef, dadosParaSalvar);
      } else {
        await setDoc(docRef, dadosParaSalvar);
      }
      setEmpresa(dadosParaSalvar);
      setFotoUpload(null);
      window.dispatchEvent(new Event("empresa-atualizada"));
    } catch (error) {
      console.error("Erro ao salvar empresa:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="perfil-empresa-container">
      <h2>Perfil da Empresa</h2>
      <form onSubmit={handleSubmit} className="perfil-empresa-form">
        <label>Nome da Empresa</label>
        <input
          type="text"
          name="nome"
          value={empresa.nome}
          onChange={handleChange}
          required
        />
        <label>Descrição</label>
        <textarea
          name="descricao"
          value={empresa.descricao}
          onChange={handleChange}
          rows={4}
          required
        />
        <label>Endereço</label>
        <input
          type="text"
          name="endereco"
          value={empresa.endereco}
          onChange={handleChange}
          ref={inputRef}
          autoComplete="off"
          required
        />
        <ul id="sugestoes-endereco" className="sugestoes-lista"></ul>
        <label>Telefone</label>
        <input
          type="tel"
          name="telefone"
          value={empresa.telefone}
          onChange={handleChange}
          required
        />
        <label>Horário</label>
        <input
          type="text"
          name="horario"
          value={empresa.horario}
          onChange={handleChange}
          required
        />
        <label>Categoria</label>
        <input
          type="text"
          name="categoria"
          value={empresa.categoria}
          onChange={handleChange}
          required
        />
        <label>Fotos</label>
        <input type="file" onChange={handleFileChange} accept="image/*" />
        <button type="submit" disabled={loading}>
          {loading ? "Salvando..." : "Salvar"}
        </button>
      </form>
      {empresa.fotos && empresa.fotos.length > 0 && (
        <div className="fotos-preview">
          {empresa.fotos.map((url, idx) => (
            <img key={idx} src={url} alt={`Foto ${idx + 1}`} />
          ))}
        </div>
      )}
    </div>
  );
}
