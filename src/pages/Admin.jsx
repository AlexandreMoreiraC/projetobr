import React from 'react';
import '../styles/Admin.css';

export default function Admin() {
  return (
    <main className="admin-container">
      <header className="admin-header">
        <h1>Área Administrativa</h1>
        <p>Gerencie as empresas cadastradas, usuários e configurações do sistema.</p>
      </header>

      <section className="admin-section">
        <h3>Empresas</h3>
        {/* Aqui você pode colocar uma lista, tabela ou componentes para gerenciar empresas */}
        <p>Em breve: lista e controle de empresas cadastradas.</p>
      </section>

      <section className="admin-section">
        <h3>Usuários</h3>
        {/* Lista e controle de usuários */}
        <p>Em breve: gerenciamento de usuários e permissões.</p>
      </section>

      <section className="admin-section">
        <h3>Configurações</h3>
        {/* Configurações gerais do sistema */}
        <p>Em breve: ajuste das configurações do portal.</p>
      </section>
    </main>
  );
}
