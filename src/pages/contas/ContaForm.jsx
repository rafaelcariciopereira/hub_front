import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { contaService } from '../../services/entityService';

const ContaForm = () => {
  const [formData, setFormData] = useState({
    nome: '',
    banco: '',
    agencia: '',
    numero: '',
    saldoInicial: '',
    descricao: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  useEffect(() => {
    if (isEdit) {
      loadConta();
    }
  }, [id]);

  const loadConta = async () => {
    try {
      setLoading(true);
      const data = await contaService.getById(id);
      setFormData({
        nome: data.nome || '',
        banco: data.banco || '',
        agencia: data.agencia || '',
        numero: data.numero || '',
        saldoInicial: data.saldoInicial || '',
        descricao: data.descricao || ''
      });
      setError('');
    } catch (err) {
      setError('Erro ao carregar conta: ' + (err.response?.data?.message || err.message));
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
        saldoInicial: parseFloat(formData.saldoInicial) || 0
      };

      if (isEdit) {
        await contaService.update(id, dataToSend);
      } else {
        await contaService.create(dataToSend);
      }

      navigate('/contas');
    } catch (err) {
      setError('Erro ao salvar conta: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/contas');
  };

  if (loading && isEdit) {
    return <div className="loading">Carregando conta...</div>;
  }

  return (
    <div>
      <div className="card">
        <h2 className="card-title">{isEdit ? 'Editar Conta' : 'Nova Conta'}</h2>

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

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="banco">Banco</label>
              <input
                type="text"
                id="banco"
                name="banco"
                className="form-control"
                value={formData.banco}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="agencia">Agência</label>
              <input
                type="text"
                id="agencia"
                name="agencia"
                className="form-control"
                value={formData.agencia}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="numero">Número da Conta</label>
              <input
                type="text"
                id="numero"
                name="numero"
                className="form-control"
                value={formData.numero}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="saldoInicial">Saldo Inicial</label>
            <input
              type="number"
              id="saldoInicial"
              name="saldoInicial"
              className="form-control"
              value={formData.saldoInicial}
              onChange={handleChange}
              step="0.01"
            />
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

export default ContaForm;
