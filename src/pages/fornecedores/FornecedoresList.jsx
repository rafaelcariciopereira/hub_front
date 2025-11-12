import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { fornecedorService } from '../../services/entityService';

const FornecedoresList = () => {
  const [fornecedores, setFornecedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadFornecedores();
  }, []);

  const loadFornecedores = async () => {
    try {
      setLoading(true);
      const data = await fornecedorService.getAll();
      setFornecedores(data);
      setError('');
    } catch (err) {
      setError('Erro ao carregar fornecedores: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir este fornecedor?')) {
      try {
        await fornecedorService.delete(id);
        loadFornecedores();
      } catch (err) {
        setError('Erro ao excluir fornecedor: ' + (err.response?.data?.message || err.message));
      }
    }
  };

  const filteredFornecedores = fornecedores.filter(fornecedor =>
    fornecedor.nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    fornecedor.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    fornecedor.telefone?.includes(searchTerm)
  );

  if (loading) {
    return <div className="loading">Carregando fornecedores...</div>;
  }

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Fornecedores</h2>
          <Link to="/fornecedores/novo" className="btn btn-primary">
            Novo Fornecedor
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
            placeholder="Buscar por nome, email ou telefone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {filteredFornecedores.length === 0 ? (
          <div className="empty-state">
            <h3>Nenhum fornecedor encontrado</h3>
            <p>Comece criando seu primeiro fornecedor.</p>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Email</th>
                <th>Telefone</th>
                <th>CPF/CNPJ</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredFornecedores.map((fornecedor) => (
                <tr key={fornecedor.id}>
                  <td>{fornecedor.nome}</td>
                  <td>{fornecedor.email || '-'}</td>
                  <td>{fornecedor.telefone || '-'}</td>
                  <td>{fornecedor.cpfCnpj || '-'}</td>
                  <td>
                    <div className="table-actions">
                      <button
                        onClick={() => navigate(`/fornecedores/${fornecedor.id}/editar`)}
                        className="btn btn-warning btn-sm"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(fornecedor.id)}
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

export default FornecedoresList;
