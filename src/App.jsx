import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import PrivateRoute from './components/PrivateRoute'
import Layout from './components/Layout'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Dashboard from './pages/Dashboard'

// Categorias
import CategoriasList from './pages/categorias/CategoriasList'
import CategoriaForm from './pages/categorias/CategoriaForm'

// Clientes
import ClientesList from './pages/clientes/ClientesList'
import ClienteForm from './pages/clientes/ClienteForm'

// Fornecedores
import FornecedoresList from './pages/fornecedores/FornecedoresList'
import FornecedorForm from './pages/fornecedores/FornecedorForm'

// Contas
import ContasList from './pages/contas/ContasList'
import ContaForm from './pages/contas/ContaForm'

// Receitas
import ReceitasList from './pages/receitas/ReceitasList'
import ReceitaForm from './pages/receitas/ReceitaForm'

// Despesas
import DespesasList from './pages/despesas/DespesasList'
import DespesaForm from './pages/despesas/DespesaForm'

// Projetos
import ProjetosList from './pages/projetos/ProjetosList'
import ProjetoForm from './pages/projetos/ProjetoForm'

// Relatórios
import RelatoriosCompleto from './pages/relatorios/RelatoriosCompleto'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route index element={<Dashboard />} />

            <Route path="categorias" element={<CategoriasList />} />
            <Route path="categorias/novo" element={<CategoriaForm />} />
            <Route path="categorias/:id/editar" element={<CategoriaForm />} />

            <Route path="clientes" element={<ClientesList />} />
            <Route path="clientes/novo" element={<ClienteForm />} />
            <Route path="clientes/:id/editar" element={<ClienteForm />} />

            <Route path="fornecedores" element={<FornecedoresList />} />
            <Route path="fornecedores/novo" element={<FornecedorForm />} />
            <Route path="fornecedores/:id/editar" element={<FornecedorForm />} />

            <Route path="contas" element={<ContasList />} />
            <Route path="contas/novo" element={<ContaForm />} />
            <Route path="contas/:id/editar" element={<ContaForm />} />

            <Route path="receitas" element={<ReceitasList />} />
            <Route path="receitas/novo" element={<ReceitaForm />} />
            <Route path="receitas/:id/editar" element={<ReceitaForm />} />

            <Route path="despesas" element={<DespesasList />} />
            <Route path="despesas/novo" element={<DespesaForm />} />
            <Route path="despesas/:id/editar" element={<DespesaForm />} />

            <Route path="projetos" element={<ProjetosList />} />
            <Route path="projetos/novo" element={<ProjetoForm />} />
            <Route path="projetos/:id/editar" element={<ProjetoForm />} />

            <Route path="relatorios" element={<RelatoriosCompleto />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
