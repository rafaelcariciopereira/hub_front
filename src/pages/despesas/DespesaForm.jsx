import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { despesaService, categoriaService, fornecedorService, contaService, projetoService } from '../../services/entityService';

const DespesaForm = () => {
  const [formData, setFormData] = useState({
    descricao: '',
    categoriaId: '',
    fornecedorId: '',
    contaId: '',
    projetoId: '',
    data: '',
    competencia: '',
    meioPagamento: '',
    valorBruto: '',
    impostosInclusos: '',
    valorLiquido: '',
    recorrente: false,
    parcelas: '',
    status: 'Pendente',
    observacao: ''
  });
  const [categorias, setCategorias] = useState([]);
  const [fornecedores, setFornecedores] = useState([]);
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
      loadDespesa();
    }
  }, [id]);

  useEffect(() => {
    calculateValorLiquido();
  }, [formData.valorBruto, formData.impostosInclusos]);

  const loadSelectOptions = async () => {
    try {
      const [categoriasData, fornecedoresData, contasData, projetosData] = await Promise.all([
        categoriaService.getAll(),
        fornecedorService.getAll(),
        contaService.getAll(),
        projetoService.getAll()
      ]);

      setCategorias(categoriasData.filter(c => c.tipo === 'Despesa'));
      setFornecedores(fornecedoresData);
      setContas(contasData);
      setProjetos(projetosData);
    } catch (err) {
      setError('Erro ao carregar opções: ' + (err.response?.data?.message || err.message));
    }
  };

  const loadDespesa = async () => {
    try {
      setLoading(true);
      const data = await despesaService.getById(id);
      setFormData({
        descricao: data.descricao || '',
        categoriaId: data.categoriaId || '',
        fornecedorId: data.fornecedorId || '',
        contaId: data.contaId || '',
        projetoId: data.projetoId || '',
        data: data.data?.split('T')[0] || '',
        competencia: data.competencia?.split('T')[0] || '',
        meioPagamento: data.meioPagamento || '',
        valorBruto: data.valorBruto || '',
        impostosInclusos: data.impostosInclusos || '',
        valorLiquido: data.valorLiquido || '',
        recorrente: data.recorrente || false,
        parcelas: data.parcelas || '',
        status: data.status || 'Pendente',
        observacao: data.observacao || ''
      });
      setError('');
    } catch (err) {
      setError('Erro ao carregar despesa: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const calculateValorLiquido = () => {
    const valorBruto = parseFloat(formData.valorBruto) || 0;
    const impostosInclusos = parseFloat(formData.impostosInclusos) || 0;
    const valorLiquido = valorBruto - impostosInclusos;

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
        fornecedorId: formData.fornecedorId ? parseInt(formData.fornecedorId) : null,
        meioPagamento: formData.meioPagamento || null,
        contaId: parseInt(formData.contaId) || 1,
        valorBruto: parseFloat(formData.valorBruto),
        impostosInclusos: parseFloat(formData.impostosInclusos) || 0,
        valorLiquido: parseFloat(formData.valorLiquido),
        recorrente: formData.recorrente,
        parcelas: formData.parcelas ? parseInt(formData.parcelas) : null,
        status: formData.status,
        observacao: formData.observacao || null,
        projetoId: formData.projetoId ? parseInt(formData.projetoId) : null
      };

      if (isEdit) {
        await despesaService.update(id, dataToSend);
      } else {
        await despesaService.create(dataToSend);
      }

      navigate('/despesas');
    } catch (err) {
      setError('Erro ao salvar despesa: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/despesas');
  };

  if (loading && isEdit) {
    return <div className="loading">Carregando despesa...</div>;
  }

  return (
    <div>
      <div className="card">
        <h2 className="card-title">{isEdit ? 'Editar Despesa' : 'Nova Despesa'}</h2>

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
              <label htmlFor="fornecedorId">Fornecedor</label>
              <select
                id="fornecedorId"
                name="fornecedorId"
                className="form-control"
                value={formData.fornecedorId}
                onChange={handleChange}
              >
                <option value="">Selecione um fornecedor</option>
                {fornecedores.map(fornecedor => (
                  <option key={fornecedor.id} value={fornecedor.id}>
                    {fornecedor.nome}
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
              <label htmlFor="meioPagamento">Meio de Pagamento</label>
              <select
                id="meioPagamento"
                name="meioPagamento"
                className="form-control"
                value={formData.meioPagamento}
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
                <option value="Pago">Pago</option>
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
              <label htmlFor="impostosInclusos">Impostos Inclusos</label>
              <input
                type="number"
                id="impostosInclusos"
                name="impostosInclusos"
                className="form-control"
                value={formData.impostosInclusos}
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

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="recorrente">
                <input
                  type="checkbox"
                  id="recorrente"
                  name="recorrente"
                  checked={formData.recorrente}
                  onChange={(e) => setFormData(prev => ({ ...prev, recorrente: e.target.checked }))}
                  style={{marginRight: '0.5rem'}}
                />
                Despesa Recorrente
              </label>
            </div>

            <div className="form-group">
              <label htmlFor="parcelas">Parcelas</label>
              <input
                type="number"
                id="parcelas"
                name="parcelas"
                className="form-control"
                value={formData.parcelas}
                onChange={handleChange}
                min="1"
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

export default DespesaForm;
