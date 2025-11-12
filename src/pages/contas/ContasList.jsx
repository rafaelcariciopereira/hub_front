import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { contaService } from '../../services/entityService';

const ContasList = () => {
  const [contas, setContas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadContas();
  }, []);

  const loadContas = async () => {
    try {
      setLoading(true);
      const data = await contaService.getAll();
      setContas(data);
      setError('');
    } catch (err) {
      setError('Erro ao carregar contas: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir esta conta?')) {
      try {
        await contaService.delete(id);
        loadContas();
      } catch (err) {
        setError('Erro ao excluir conta: ' + (err.response?.data?.message || err.message));
      }
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value || 0);
  };

  const filteredContas = contas.filter(conta =>
    conta.nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    conta.banco?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <div className="loading">Carregando contas...</div>;
  }

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Contas Bancárias</h2>
          <Link to="/contas/novo" className="btn btn-primary">
            Nova Conta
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
            placeholder="Buscar por nome ou banco..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {filteredContas.length === 0 ? (
          <div className="empty-state">
            <h3>Nenhuma conta encontrada</h3>
            <p>Comece criando sua primeira conta bancária.</p>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Banco</th>
                <th>Agência</th>
                <th>Conta</th>
                <th>Saldo Inicial</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredContas.map((conta) => (
                <tr key={conta.id}>
                  <td>{conta.nome}</td>
                  <td>{conta.banco || '-'}</td>
                  <td>{conta.agencia || '-'}</td>
                  <td>{conta.numero || '-'}</td>
                  <td>{formatCurrency(conta.saldoInicial)}</td>
                  <td>
                    <div className="table-actions">
                      <button
                        onClick={() => navigate(`/contas/${conta.id}/editar`)}
                        className="btn btn-warning btn-sm"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(conta.id)}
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

export default ContasList;
