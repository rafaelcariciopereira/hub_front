import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { projetoService, clienteService } from '../../services/entityService';

const ProjetoForm = () => {
  const [formData, setFormData] = useState({
    nome: '',
    clienteId: '',
    descricao: '',
    dataInicio: '',
    dataFim: '',
    status: 'Planejado',
    observacoes: ''
  });
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  useEffect(() => {
    loadClientes();
    if (isEdit) {
      loadProjeto();
    }
  }, [id]);

  const loadClientes = async () => {
    try {
      const data = await clienteService.getAll();
      setClientes(data);
    } catch (err) {
      setError('Erro ao carregar clientes: ' + (err.response?.data?.message || err.message));
    }
  };

  const loadProjeto = async () => {
    try {
      setLoading(true);
      const data = await projetoService.getById(id);
      setFormData({
        nome: data.nome || '',
        clienteId: data.clienteId || '',
        descricao: data.descricao || '',
        dataInicio: data.dataInicio?.split('T')[0] || '',
        dataFim: data.dataFim?.split('T')[0] || '',
        status: data.status || 'Planejado',
        observacoes: data.observacoes || ''
      });
      setError('');
    } catch (err) {
      setError('Erro ao carregar projeto: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.nome.trim()) {
      setError('O nome é obrigatório');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const dataToSend = {
        ...formData,
        clienteId: formData.clienteId || null
      };

      if (isEdit) {
        await projetoService.update(id, dataToSend);
      } else {
        await projetoService.create(dataToSend);
      }

      navigate('/projetos');
    } catch (err) {
      setError('Erro ao salvar projeto: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/projetos');
  };

  if (loading && isEdit) {
    return <div className="loading">Carregando projeto...</div>;
  }

  return (
    <div>
      <div className="card">
        <h2 className="card-title">{isEdit ? 'Editar Projeto' : 'Novo Projeto'}</h2>

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="nome">Nome *</label>
            <input
              type="text"
              id="nome"
              name="nome"
              className="form-control"
              value={formData.nome}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="clienteId">Cliente</label>
            <select
              id="clienteId"
              name="clienteId"
              className="form-control"
              value={formData.clienteId}
              onChange={handleChange}
            >
              <option value="">Selecione um cliente</option>
              {clientes.map(cliente => (
                <option key={cliente.id} value={cliente.id}>
                  {cliente.nome}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="descricao">Descrição</label>
            <textarea
              id="descricao"
              name="descricao"
              className="form-control"
              rows="3"
              value={formData.descricao}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="dataInicio">Data de Início</label>
              <input
                type="date"
                id="dataInicio"
                name="dataInicio"
                className="form-control"
                value={formData.dataInicio}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="dataFim">Data de Fim</label>
              <input
                type="date"
                id="dataFim"
                name="dataFim"
                className="form-control"
                value={formData.dataFim}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                name="status"
                className="form-control"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="Planejado">Planejado</option>
                <option value="Em Andamento">Em Andamento</option>
                <option value="Pausado">Pausado</option>
                <option value="Concluído">Concluído</option>
                <option value="Cancelado">Cancelado</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="observacoes">Observações</label>
            <textarea
              id="observacoes"
              name="observacoes"
              className="form-control"
              rows="3"
              value={formData.observacoes}
              onChange={handleChange}
            />
          </div>

          <div className="form-group" style={{ display: 'flex', gap: '1rem' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={handleCancel}>
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjetoForm;
