import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { receitaService } from '../../services/entityService';

const ReceitasList = () => {
  const [receitas, setReceitas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadReceitas();
  }, []);

  const loadReceitas = async () => {
    try {
      setLoading(true);
      const data = await receitaService.getAll();
      setReceitas(data);
      setError('');
    } catch (err) {
      setError('Erro ao carregar receitas: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir esta receita?')) {
      try {
        await receitaService.delete(id);
        loadReceitas();
      } catch (err) {
        setError('Erro ao excluir receita: ' + (err.response?.data?.message || err.message));
      }
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value || 0);
  };

  const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('pt-BR');
  };

  const filteredReceitas = receitas.filter(receita =>
    receita.descricao?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    receita.cliente?.nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    receita.categoria?.nome?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <div className="loading">Carregando receitas...</div>;
  }

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Receitas</h2>
          <Link to="/receitas/novo" className="btn btn-primary">
            Nova Receita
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
            placeholder="Buscar por descrição, cliente ou categoria..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {filteredReceitas.length === 0 ? (
          <div className="empty-state">
            <h3>Nenhuma receita encontrada</h3>
            <p>Comece criando sua primeira receita.</p>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Descrição</th>
                <th>Cliente</th>
                <th>Categoria</th>
                <th>Data Vencimento</th>
                <th>Valor</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredReceitas.map((receita) => (
                <tr key={receita.id}>
                  <td>{receita.descricao}</td>
                  <td>{receita.cliente?.nome || '-'}</td>
                  <td>{receita.categoria?.nome || '-'}</td>
                  <td>{formatDate(receita.dataVencimento)}</td>
                  <td>{formatCurrency(receita.valorLiquido)}</td>
                  <td>
                    <span className={`badge ${
                      receita.status === 'Recebido' ? 'badge-success' :
                      receita.status === 'Pendente' ? 'badge-warning' : 'badge-danger'
                    }`}>
                      {receita.status}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button
                        onClick={() => navigate(`/receitas/${receita.id}/editar`)}
                        className="btn btn-warning btn-sm"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(receita.id)}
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

export default ReceitasList;
