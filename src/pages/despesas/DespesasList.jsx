import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { despesaService } from '../../services/entityService';

const DespesasList = () => {
  const [despesas, setDespesas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadDespesas();
  }, []);

  const loadDespesas = async () => {
    try {
      setLoading(true);
      const data = await despesaService.getAll();
      setDespesas(data);
      setError('');
    } catch (err) {
      setError('Erro ao carregar despesas: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir esta despesa?')) {
      try {
        await despesaService.delete(id);
        loadDespesas();
      } catch (err) {
        setError('Erro ao excluir despesa: ' + (err.response?.data?.message || err.message));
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

  const filteredDespesas = despesas.filter(despesa =>
    despesa.descricao?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    despesa.fornecedor?.nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    despesa.categoria?.nome?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <div className="loading">Carregando despesas...</div>;
  }

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Despesas</h2>
          <Link to="/despesas/novo" className="btn btn-primary">
            Nova Despesa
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
            placeholder="Buscar por descrição, fornecedor ou categoria..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {filteredDespesas.length === 0 ? (
          <div className="empty-state">
            <h3>Nenhuma despesa encontrada</h3>
            <p>Comece criando sua primeira despesa.</p>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Descrição</th>
                <th>Fornecedor</th>
                <th>Categoria</th>
                <th>Data Vencimento</th>
                <th>Valor</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredDespesas.map((despesa) => (
                <tr key={despesa.id}>
                  <td>{despesa.descricao}</td>
                  <td>{despesa.fornecedor?.nome || '-'}</td>
                  <td>{despesa.categoria?.nome || '-'}</td>
                  <td>{formatDate(despesa.dataVencimento)}</td>
                  <td>{formatCurrency(despesa.valorLiquido)}</td>
                  <td>
                    <span className={`badge ${
                      despesa.status === 'Pago' ? 'badge-success' :
                      despesa.status === 'Pendente' ? 'badge-warning' : 'badge-danger'
                    }`}>
                      {despesa.status}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button
                        onClick={() => navigate(`/despesas/${despesa.id}/editar`)}
                        className="btn btn-warning btn-sm"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(despesa.id)}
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

export default DespesasList;
