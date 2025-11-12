import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { projetoService } from '../../services/entityService';

const ProjetosList = () => {
  const [projetos, setProjetos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadProjetos();
  }, []);

  const loadProjetos = async () => {
    try {
      setLoading(true);
      const data = await projetoService.getAll();
      setProjetos(data);
      setError('');
    } catch (err) {
      setError('Erro ao carregar projetos: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir este projeto?')) {
      try {
        await projetoService.delete(id);
        loadProjetos();
      } catch (err) {
        setError('Erro ao excluir projeto: ' + (err.response?.data?.message || err.message));
      }
    }
  };

  const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('pt-BR');
  };

  const filteredProjetos = projetos.filter(projeto =>
    projeto.nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    projeto.cliente?.nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    projeto.status?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <div className="loading">Carregando projetos...</div>;
  }

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Projetos</h2>
          <Link to="/projetos/novo" className="btn btn-primary">
            Novo Projeto
          </Link>
        </div>

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        <div className="form-group">
          <input
            type="text"
            className="form-control"
            placeholder="Buscar por nome, cliente ou status..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {filteredProjetos.length === 0 ? (
          <div className="empty-state">
            <h3>Nenhum projeto encontrado</h3>
            <p>Comece criando seu primeiro projeto.</p>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Cliente</th>
                <th>Data Início</th>
                <th>Data Fim</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredProjetos.map((projeto) => (
                <tr key={projeto.id}>
                  <td>{projeto.nome}</td>
                  <td>{projeto.cliente?.nome || '-'}</td>
                  <td>{formatDate(projeto.dataInicio)}</td>
                  <td>{formatDate(projeto.dataFim)}</td>
                  <td>
                    <span className={`badge ${
                      projeto.status === 'Concluído' ? 'badge-success' :
                      projeto.status === 'Em Andamento' ? 'badge-info' :
                      projeto.status === 'Pausado' ? 'badge-warning' : 'badge-danger'
                    }`}>
                      {projeto.status}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button
                        onClick={() => navigate(`/projetos/${projeto.id}/editar`)}
                        className="btn btn-warning btn-sm"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(projeto.id)}
                        className="btn btn-danger btn-sm"
                      >
                        Excluir
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ProjetosList;
