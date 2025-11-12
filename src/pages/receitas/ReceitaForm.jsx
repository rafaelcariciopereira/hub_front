import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { receitaService, categoriaService, clienteService, contaService, projetoService } from '../../services/entityService';

const ReceitaForm = () => {
  const [formData, setFormData] = useState({
    descricao: '',
    categoriaId: '',
    clienteId: '',
    contaId: '',
    projetoId: '',
    data: '',
    competencia: '',
    meioRecebimento: '',
    valorBruto: '',
    impostosRetidos: '',
    taxas: '',
    valorLiquido: '',
    status: 'Pendente',
    observacao: ''
  });
  const [categorias, setCategorias] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [contas, setContas] = useState([]);
  const [projetos, setProjetos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  useEffect(() => {
    loadSelectOptions();
    if (isEdit) {
      loadReceita();
    }
  }, [id]);

  useEffect(() => {
    calculateValorLiquido();
  }, [formData.valorBruto, formData.impostosRetidos, formData.taxas]);

  const loadSelectOptions = async () => {
    try {
      const [categoriasData, clientesData, contasData, projetosData] = await Promise.all([
        categoriaService.getAll(),
        clienteService.getAll(),
        contaService.getAll(),
        projetoService.getAll()
      ]);

      setCategorias(categoriasData.filter(c => c.tipo === 'Receita'));
      setClientes(clientesData);
      setContas(contasData);
      setProjetos(projetosData);
    } catch (err) {
      setError('Erro ao carregar opções: ' + (err.response?.data?.message || err.message));
    }
  };
  const formatDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  // Garante que é uma data válida e não "Invalid Date"
  if (isNaN(date)) return '';
  return date.toISOString().split('T')[0];
};


  const loadReceita = async () => {
    try {
      setLoading(true);
      const data = await receitaService.getById(id);
      setFormData({
        descricao: data.descricao || '',
        categoriaId: data.categoriaId || '',
        clienteId: data.clienteId || '',
        contaId: data.contaId || '',
        projetoId: data.projetoId || '',
        data: data.data ? formatDate(data.data) : '',
        competencia: data.competencia ? formatDate(data.competencia) : '',
        meioRecebimento: data.meioRecebimento || '',
        valorBruto: data.valorBruto || '',
        impostosRetidos: data.impostosRetidos || '',
        taxas: data.taxas || '',
        valorLiquido: data.valorLiquido || '',
        status: data.status || 'Pendente',
        observacao: data.observacao || ''
      });
      setError('');
    } catch (err) {
      setError('Erro ao carregar receita: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const calculateValorLiquido = () => {
    const valorBruto = parseFloat(formData.valorBruto) || 0;
    const impostosRetidos = parseFloat(formData.impostosRetidos) || 0;
    const taxas = parseFloat(formData.taxas) || 0;
    const valorLiquido = valorBruto - impostosRetidos - taxas;

    setFormData(prev => ({
      ...prev,
      valorLiquido: valorLiquido.toFixed(2)
    }));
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

    if (!formData.descricao.trim()) {
      setError('A descrição é obrigatória');
      return;
    }

    if (!formData.valorBruto) {
      setError('O valor bruto é obrigatório');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const dataToSend = {
        data: formData.data || new Date().toISOString().split('T')[0],
        competencia: formData.competencia || formData.data || new Date().toISOString().split('T')[0],
        descricao: formData.descricao,
        categoriaId: parseInt(formData.categoriaId) || 1,
        clienteId: formData.clienteId ? parseInt(formData.clienteId) : null,
        meioRecebimento: formData.meioRecebimento || null,
        contaId: parseInt(formData.contaId) || 1,
        valorBruto: parseFloat(formData.valorBruto),
        impostosRetidos: parseFloat(formData.impostosRetidos) || 0,
        taxas: parseFloat(formData.taxas) || 0,
        valorLiquido: parseFloat(formData.valorLiquido),
        status: formData.status,
        observacao: formData.observacao || null,
        projetoId: formData.projetoId ? parseInt(formData.projetoId) : null
      };

      if (isEdit) {
        await receitaService.update(id, dataToSend);
      } else {
        await receitaService.create(dataToSend);
      }

      navigate('/receitas');
    } catch (err) {
      setError('Erro ao salvar receita: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/receitas');
  };

  if (loading && isEdit) {
    return <div className="loading">Carregando receita...</div>;
  }

  return (
    <div>
      <div className="card">
        <h2 className="card-title">{isEdit ? 'Editar Receita' : 'Nova Receita'}</h2>

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="descricao">Descrição *</label>
            <input
              type="text"
              id="descricao"
              name="descricao"
              className="form-control"
              value={formData.descricao}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="categoriaId">Categoria</label>
              <select
                id="categoriaId"
                name="categoriaId"
                className="form-control"
                value={formData.categoriaId}
                onChange={handleChange}
              >
                <option value="">Selecione uma categoria</option>
                {categorias.map(categoria => (
                  <option key={categoria.id} value={categoria.id}>
                    {categoria.nome}
                  </option>
                ))}
              </select>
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
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="contaId">Conta</label>
              <select
                id="contaId"
                name="contaId"
                className="form-control"
                value={formData.contaId}
                onChange={handleChange}
              >
                <option value="">Selecione uma conta</option>
                {contas.map(conta => (
                  <option key={conta.id} value={conta.id}>
                    {conta.nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="projetoId">Projeto</label>
              <select
                id="projetoId"
                name="projetoId"
                className="form-control"
                value={formData.projetoId}
                onChange={handleChange}
              >
                <option value="">Selecione um projeto</option>
                {projetos.map(projeto => (
                  <option key={projeto.id} value={projeto.id}>
                    {projeto.nome}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="data">Data *</label>
              <input
                type="date"
                id="data"
                name="data"
                className="form-control"
                value={formData.data}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="competencia">Competência *</label>
              <input
                type="date"
                id="competencia"
                name="competencia"
                className="form-control"
                value={formData.competencia}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="meioRecebimento">Meio de Recebimento</label>
              <select
                id="meioRecebimento"
                name="meioRecebimento"
                className="form-control"
                value={formData.meioRecebimento}
                onChange={handleChange}
              >
                <option value="">Selecione</option>
                <option value="Dinheiro">Dinheiro</option>
                <option value="PIX">PIX</option>
                <option value="Transferência">Transferência</option>
                <option value="Cartão Crédito">Cartão de Crédito</option>
                <option value="Cartão Débito">Cartão de Débito</option>
                <option value="Boleto">Boleto</option>
                <option value="Cheque">Cheque</option>
              </select>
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
                <option value="Pendente">Pendente</option>
                <option value="Recebido">Recebido</option>
                <option value="Cancelado">Cancelado</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="valorBruto">Valor Bruto *</label>
              <input
                type="number"
                id="valorBruto"
                name="valorBruto"
                className="form-control"
                value={formData.valorBruto}
                onChange={handleChange}
                step="0.01"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="impostosRetidos">Impostos Retidos</label>
              <input
                type="number"
                id="impostosRetidos"
                name="impostosRetidos"
                className="form-control"
                value={formData.impostosRetidos}
                onChange={handleChange}
                step="0.01"
              />
            </div>

            <div className="form-group">
              <label htmlFor="taxas">Taxas</label>
              <input
                type="number"
                id="taxas"
                name="taxas"
                className="form-control"
                value={formData.taxas}
                onChange={handleChange}
                step="0.01"
              />
            </div>

            <div className="form-group">
              <label htmlFor="valorLiquido">Valor Líquido</label>
              <input
                type="number"
                id="valorLiquido"
                name="valorLiquido"
                className="form-control"
                value={formData.valorLiquido}
                readOnly
                style={{ backgroundColor: '#f0f0f0' }}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="observacao">Observações</label>
            <textarea
              id="observacao"
              name="observacao"
              className="form-control"
              rows="3"
              value={formData.observacao}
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

export default ReceitaForm;
