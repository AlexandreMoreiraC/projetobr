import React from 'react';
import '../styles/Home.css';
import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <main className="home">
      <section className="home-intro">
        <h1>Bem-vindo ao Portal de Empresas em Lisboa</h1>
        <p>
          Aqui você encontra as melhores empresas locais, serviços e novidades para facilitar sua vida na capital portuguesa.
        </p>
        <Link to="/mapa" className="btn-map">
          Ver Empresas no Mapa
        </Link>
      </section>
    </main>
  );
}
