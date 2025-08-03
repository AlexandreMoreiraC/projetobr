import React, { useEffect, useState, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
  CircleMarker,
  useMap,
} from "react-leaflet";
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  doc,
  updateDoc,
} from "firebase/firestore";
import { db, auth } from "../services/firebase";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import "../styles/Mapa.css";

function LocationMarker({ onSelectPosition }) {
  useMapEvents({
    click(e) {
      onSelectPosition(e.latlng);
    },
  });
  return null;
}

function CurrentLocationCircle({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.setView(position, 16);
    }
  }, [position, map]);

  if (!position) return null;

  return (
    <CircleMarker
      center={position}
      pathOptions={{ color: "blue", fillColor: "blue", fillOpacity: 0.5 }}
      radius={10}
    >
      <Popup>Você está aqui</Popup>
    </CircleMarker>
  );
}

function Recenter({ latlng }) {
  const map = useMap();

  useEffect(() => {
    if (latlng) {
      map.setView(latlng, 16, { animate: true });
    }
  }, [latlng, map]);

  return null;
}

function SearchBar({ onSearch }) {
  const [input, setInput] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() === "") return;
    onSearch(input.trim());
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Pesquisar endereço..."
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />
      <button type="submit">Buscar</button>
    </form>
  );
}

const Mapa = () => {
  const [user, setUser] = useState(null);
  const [empresas, setEmpresas] = useState([]);
  const [novaEmpresa, setNovaEmpresa] = useState({
    nome: "",
    descricao: "",
    telefone: "",
    horario: "",
    imagem: "",
    lat: null,
    lng: null,
  });
  const [editando, setEditando] = useState(false);
  const [imagemFile, setImagemFile] = useState(null);
  const [empresaDoUsuario, setEmpresaDoUsuario] = useState(null);
  const [userPosition, setUserPosition] = useState(null);
  const [searchPosition, setSearchPosition] = useState(null);
  const watchId = useRef(null);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        setUser(user);
        const q = query(
          collection(db, "empresas"),
          where("userId", "==", user.uid)
        );
        const snap = await getDocs(q);
        if (!snap.empty) {
          setEmpresaDoUsuario({ id: snap.docs[0].id, ...snap.docs[0].data() });
        }
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const fetchEmpresas = async () => {
      const q = query(collection(db, "empresas"));
      const snap = await getDocs(q);
      const lista = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setEmpresas(lista);
    };
    fetchEmpresas();
  }, [empresaDoUsuario]);

  useEffect(() => {
    if (!navigator.geolocation) return;
    watchId.current = navigator.geolocation.watchPosition(
      (pos) => {
        setUserPosition([pos.coords.latitude, pos.coords.longitude]);
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
    );
    return () => {
      if (watchId.current !== null) {
        navigator.geolocation.clearWatch(watchId.current);
      }
    };
  }, []);

  const handleSelectPosition = (latlng) => {
    if (!user || empresaDoUsuario) return;
    setNovaEmpresa((prev) => ({ ...prev, lat: latlng.lat, lng: latlng.lng }));
  };

  const handleChange = (e) => {
    setNovaEmpresa((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleImageChange = (e) => {
    setImagemFile(e.target.files[0]);
  };

  const uploadImagemCloudinary = async (file) => {
    const form = new FormData();
    form.append("file", file);
    form.append("upload_preset", "unsigned_preset");
    const res = await fetch(
      "https://api.cloudinary.com/v1_1/dxsdzu7uc/image/upload",
      {
        method: "POST",
        body: form,
      }
    );
    const data = await res.json();
    return data.secure_url;
  };

  const handleSalvar = async () => {
    if (!user || empresaDoUsuario) return;
    let imagemURL = "";
    if (imagemFile) {
      imagemURL = await uploadImagemCloudinary(imagemFile);
    }
    const nova = {
      ...novaEmpresa,
      imagem: imagemURL,
      userId: user.uid,
    };
    const docRef = await addDoc(collection(db, "empresas"), nova);
    setEmpresaDoUsuario({ id: docRef.id, ...nova });
    setNovaEmpresa({
      nome: "",
      descricao: "",
      telefone: "",
      horario: "",
      imagem: "",
      lat: null,
      lng: null,
    });
    setImagemFile(null);
  };

  const handleEditar = () => {
    setNovaEmpresa({ ...empresaDoUsuario });
    setEditando(true);
  };

  const handleAtualizar = async () => {
    if (!empresaDoUsuario) return;
    let imagemURL = empresaDoUsuario.imagem;
    if (imagemFile) {
      imagemURL = await uploadImagemCloudinary(imagemFile);
    }
    const atualizada = {
      ...novaEmpresa,
      imagem: imagemURL,
    };
    await updateDoc(doc(db, "empresas", empresaDoUsuario.id), atualizada);
    setEmpresaDoUsuario({ id: empresaDoUsuario.id, ...atualizada });
    setNovaEmpresa({
      nome: "",
      descricao: "",
      telefone: "",
      horario: "",
      imagem: "",
      lat: null,
      lng: null,
    });
    setImagemFile(null);
    setEditando(false);
  };

  const icon = new L.Icon({
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
  });

  const searchIcon = new L.Icon({
    iconUrl:
      "https://cdn-icons-png.flaticon.com/512/684/684908.png",
    iconSize: [30, 40],
    iconAnchor: [15, 40],
  });

  const handleSearch = async (query) => {
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        query
      )}`;
      const response = await fetch(url);
      const data = await response.json();
      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        setSearchPosition([parseFloat(lat), parseFloat(lon)]);
      } else {
        alert("Endereço não encontrado.");
      }
    } catch {
      alert("Erro na busca do endereço.");
    }
  };

  return (
    <div className="mapa-container">
      <SearchBar onSearch={handleSearch} />
      <MapContainer
        center={userPosition || [-15.793889, -47.882778]}
        zoom={userPosition ? 16 : 4}
        style={{ height: "100vh", width: "100vw" }}
        scrollWheelZoom={true}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Recenter latlng={searchPosition || userPosition} />
        <LocationMarker onSelectPosition={handleSelectPosition} />
        <CurrentLocationCircle position={userPosition} />
        {searchPosition && (
          <Marker position={searchPosition} icon={searchIcon}>
            <Popup>Local encontrado</Popup>
          </Marker>
        )}
        {empresas
          .filter((empresa) => empresa.lat && empresa.lng)
          .map((empresa) => (
            <Marker
              key={empresa.id}
              position={[empresa.lat, empresa.lng]}
              icon={icon}
            >
              <Popup>
                <h3>{empresa.nome}</h3>
                <p>{empresa.descricao}</p>
                <p>Telefone: {empresa.telefone}</p>
                <p>Horário: {empresa.horario}</p>
                {empresa.imagem && (
                  <img src={empresa.imagem} alt="Empresa" width="100%" />
                )}
              </Popup>
            </Marker>
          ))}
        {user && !empresaDoUsuario && novaEmpresa.lat && novaEmpresa.lng && (
          <Marker position={[novaEmpresa.lat, novaEmpresa.lng]} icon={icon}>
            <Popup>
              <div className="popup-form">
                <h4>Cadastrar Empresa</h4>
                <input
                  type="text"
                  name="nome"
                  placeholder="Nome"
                  value={novaEmpresa.nome}
                  onChange={handleChange}
                />
                <textarea
                  name="descricao"
                  placeholder="Descrição"
                  value={novaEmpresa.descricao}
                  onChange={handleChange}
                />
                <input
                  type="text"
                  name="telefone"
                  placeholder="Telefone"
                  value={novaEmpresa.telefone}
                  onChange={handleChange}
                />
                <input
                  type="text"
                  name="horario"
                  placeholder="Horário"
                  value={novaEmpresa.horario}
                  onChange={handleChange}
                />
                <input type="file" onChange={handleImageChange} />
                <button onClick={handleSalvar}>Salvar</button>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>

      {empresaDoUsuario && (
        <div className="formulario">
          <h3>Sua empresa cadastrada</h3>
          {!editando ? (
            <>
              <p>
                <strong>{empresaDoUsuario.nome}</strong>
              </p>
              <p>{empresaDoUsuario.descricao}</p>
              <p>{empresaDoUsuario.telefone}</p>
              <p>{empresaDoUsuario.horario}</p>
              {empresaDoUsuario.imagem && (
                <img src={empresaDoUsuario.imagem} alt="Empresa" width="100%" />
              )}
              <button onClick={handleEditar}>Editar</button>
            </>
          ) : (
            <>
              <input
                type="text"
                name="nome"
                value={novaEmpresa.nome}
                onChange={handleChange}
              />
              <textarea
                name="descricao"
                value={novaEmpresa.descricao}
                onChange={handleChange}
              />
              <input
                type="text"
                name="telefone"
                value={novaEmpresa.telefone}
                onChange={handleChange}
              />
              <input
                type="text"
                name="horario"
                value={novaEmpresa.horario}
                onChange={handleChange}
              />
              <input type="file" onChange={handleImageChange} />
              <button onClick={handleAtualizar}>Atualizar</button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default Mapa;
