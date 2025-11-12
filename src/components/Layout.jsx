import { useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout = () => {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false); // controla o dropdown
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div>
      <nav className="navbar">
        <div className="navbar-brand">HubEmpresas</div>
        <ul className="navbar-nav">
          <li><Link to="/">Dashboard</Link></li>
          <li><Link to="/relatorios">Relatórios</Link></li>
          <li><Link to="/categorias">Categorias</Link></li>
          <li><Link to="/clientes">Clientes</Link></li>
          <li><Link to="/fornecedores">Fornecedores</Link></li>
          <li><Link to="/contas">Contas</Link></li>
          <li><Link to="/receitas">Receitas</Link></li>
          <li><Link to="/despesas">Despesas</Link></li>
          <li><Link to="/projetos">Projetos</Link></li>
        </ul>

        <div className="navbar-user">
          <span>Olá, {user?.nome}</span>
          <button onClick={handleLogout} className="btn btn-secondary btn-sm">
            Sair
          </button>
        </div>
      </nav>
      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
