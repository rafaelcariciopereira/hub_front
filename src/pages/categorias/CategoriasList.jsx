import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { categoriaService } from '../../services/entityService';

const CategoriasList = () => {
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadCategorias();
  }, []);

  const loadCategorias = async () => {
    try {
      setLoading(true);
      const data = await categoriaService.getAll();
      setCategorias(data);
      setError('');
    } catch (err) {
      setError('Erro ao carregar categorias: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir esta categoria?')) {
      try {
        await categoriaService.delete(id);
        loadCategorias();
      } catch (err) {
        setError('Erro ao excluir categoria: ' + (err.response?.data?.message || err.message));
      }
    }
  };

  const filteredCategorias = categorias.filter(categoria =>
    categoria.nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    categoria.tipo?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <div className="loading">Carregando categorias...</div>;
  }

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Categorias</h2>
          <Link to="/categorias/novo" className="btn btn-primary">
            Nova Categoria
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
            placeholder="Buscar por nome ou tipo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {filteredCategorias.length === 0 ? (
          <div className="empty-state">
            <h3>Nenhuma categoria encontrada</h3>
            <p>Comece criando sua primeira categoria.</p>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Tipo</th>
                <th>Descrição</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredCategorias.map((categoria) => (
                <tr key={categoria.id}>
                  <td>{categoria.nome}</td>
                  <td>
                    <span className={`badge ${categoria.tipo === 'Receita' ? 'badge-success' : 'badge-danger'}`}>
                      {categoria.tipo}
                    </span>
                  </td>
                  <td>{categoria.descricao || '-'}</td>
                  <td>
                    <div className="table-actions">
                      <button
                        onClick={() => navigate(`/categorias/${categoria.id}/editar`)}
                        className="btn btn-warning btn-sm"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(categoria.id)}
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

export default CategoriasList;
