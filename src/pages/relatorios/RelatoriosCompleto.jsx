import { useEffect, useState } from 'react';
import relatoriosService from '../../services/relatoriosService';

const RelatoriosCompleto = () => {
  const [relatorio, setRelatorio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [periodo, setPeriodo] = useState({ dataInicio: '', dataFim: '' });

  useEffect(() => {
    const hoje = new Date();
    const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    const fimMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);

    setPeriodo({
      dataInicio: inicioMes.toISOString().split("T")[0],
      dataFim: fimMes.toISOString().split("T")[0],
    });
  }, []);

  useEffect(() => {
    if (periodo.dataInicio && periodo.dataFim) {
      loadRelatorio({
        dataInicio: `${periodo.dataInicio}T00:00:00`,
        dataFim: `${periodo.dataFim}T23:59:59`,
      });
    }
  }, [periodo]);

  const loadRelatorio = async (params = {}) => {
    try {
      setLoading(true);
      setError(null);
      const data = await relatoriosService.getRelatorioCompleto(params);
      setRelatorio(data);
    } catch (error) {
      console.error("Erro ao carregar relatório:", error);
      setError("Erro ao carregar o relatório completo");
    } finally {
      setLoading(false);
    }
  };

  const handleFiltrar = () => {
    const params = {};
    if (periodo.dataInicio)
      params.dataInicio = `${periodo.dataInicio}T00:00:00`;
    if (periodo.dataFim)
      params.dataFim = `${periodo.dataFim}T23:59:59`;

    loadRelatorio(params);
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatPercent = (value) => {
    return `${value.toFixed(2)}%`;
  };

  if (loading) {
    return <div className="loading">Carregando relatório completo...</div>;
  }

  if (error) {
    return (
      <div>
        <h1>Relatório Completo</h1>
        <div className="error-message" style={{color: '#e74c3c', padding: '1rem', background: '#ffe0e0', borderRadius: '4px'}}>
          {error}
        </div>
      </div>
    );
  }

  if (!relatorio) {
    return <div>Nenhum dado disponível</div>;
  }

  const ind = relatorio.indicadores;

  return (
    <div>
      <h1 style={{marginBottom: '1rem'}}>Relatório Financeiro Completo</h1>

      {/* Filtros */}
      <div style={{marginBottom: '2rem', padding: '1rem', background: '#f8f9fa', borderRadius: '4px'}}>
        <div style={{display: 'flex', gap: '1rem', alignItems: 'end'}}>
          <div>
            <label style={{display: 'block', marginBottom: '0.5rem'}}>Data Início:</label>
            <input
              type="date"
              value={periodo.dataInicio}
              onChange={(e) => setPeriodo({...periodo, dataInicio: e.target.value})}
              style={{padding: '0.5rem'}}
            />
          </div>
          <div>
            <label style={{display: 'block', marginBottom: '0.5rem'}}>Data Fim:</label>
            <input
              type="date"
              value={periodo.dataFim}
              onChange={(e) => setPeriodo({...periodo, dataFim: e.target.value})}
              style={{padding: '0.5rem'}}
            />
          </div>
          <button
            onClick={handleFiltrar}
            className="btn btn-primary"
          >
            Filtrar
          </button>
        </div>
      </div>

      {/* Indicadores Principais */}
      <h2>Indicadores Gerais</h2>
      <div className="dashboard-grid" style={{marginBottom: '2rem'}}>
        <div className="dashboard-card">
          <h3>Receita Total Líquida</h3>
          <div className="value" style={{color: '#27ae60'}}>
            {formatCurrency(ind.receitaTotalLiquida)}
          </div>
          <small>{ind.quantidadeReceitas} receitas</small>
        </div>
        <div className="dashboard-card">
          <h3>Despesa Total Líquida</h3>
          <div className="value" style={{color: '#e74c3c'}}>
            {formatCurrency(ind.despesaTotalLiquida)}
          </div>
          <small>{ind.quantidadeDespesas} despesas</small>
        </div>
        <div className="dashboard-card">
          <h3>Lucro Líquido</h3>
          <div className="value" style={{color: ind.lucroLiquido >= 0 ? '#27ae60' : '#e74c3c'}}>
            {formatCurrency(ind.lucroLiquido)}
          </div>
          <small>Margem: {formatPercent(ind.margemLiquida)}</small>
        </div>
        <div className="dashboard-card">
          <h3>Total de Impostos</h3>
          <div className="value" style={{color: '#9b59b6'}}>
            {formatCurrency(ind.impostosReceitaTotal + ind.taxasReceitaTotal + ind.impostosDespesaTotal)}
          </div>
          <small>Tributos do período</small>
        </div>
      </div>

      {/* Receitas por Categoria */}
      <h2>Receitas por Categoria</h2>
      <div style={{marginBottom: '2rem'}}>
        <table className="table">
          <thead>
            <tr>
              <th>Categoria</th>
              <th>Valor Bruto</th>
              <th>Valor Líquido</th>
              <th>Quantidade</th>
              <th>% do Total</th>
            </tr>
          </thead>
          <tbody>
            {relatorio.receitasPorCategoria.map((item) => (
              <tr key={item.categoriaId}>
                <td>{item.categoriaNome}</td>
                <td style={{color: '#27ae60'}}>{formatCurrency(item.valorBruto)}</td>
                <td style={{color: '#27ae60'}}>{formatCurrency(item.valorLiquido)}</td>
                <td>{item.quantidade}</td>
                <td>{formatPercent(item.percentualDoTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Despesas por Categoria */}
      <h2>Despesas por Categoria</h2>
      <div style={{marginBottom: '2rem'}}>
        <table className="table">
          <thead>
            <tr>
              <th>Categoria</th>
              <th>Valor Bruto</th>
              <th>Valor Líquido</th>
              <th>Quantidade</th>
              <th>% do Total</th>
            </tr>
          </thead>
          <tbody>
            {relatorio.despesasPorCategoria.map((item) => (
              <tr key={item.categoriaId}>
                <td>{item.categoriaNome}</td>
                <td style={{color: '#e74c3c'}}>{formatCurrency(item.valorBruto)}</td>
                <td style={{color: '#e74c3c'}}>{formatCurrency(item.valorLiquido)}</td>
                <td>{item.quantidade}</td>
                <td>{formatPercent(item.percentualDoTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Fluxo de Caixa por Conta */}
      <h2>Fluxo de Caixa por Conta</h2>
      <div style={{marginBottom: '2rem'}}>
        <table className="table">
          <thead>
            <tr>
              <th>Conta</th>
              <th>Total Receitas</th>
              <th>Total Despesas</th>
              <th>Saldo</th>
            </tr>
          </thead>
          <tbody>
            {relatorio.fluxoCaixaPorConta.map((item) => (
              <tr key={item.contaId}>
                <td>{item.contaNome}</td>
                <td style={{color: '#27ae60'}}>{formatCurrency(item.totalReceitas)}</td>
                <td style={{color: '#e74c3c'}}>{formatCurrency(item.totalDespesas)}</td>
                <td style={{color: item.saldo >= 0 ? '#27ae60' : '#e74c3c', fontWeight: 'bold'}}>
                  {formatCurrency(item.saldo)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Top 10 Clientes */}
      <h2>Top 10 Clientes por Receita</h2>
      <div style={{marginBottom: '2rem'}}>
        <table className="table">
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Valor Bruto</th>
              <th>Valor Líquido</th>
              <th>Quantidade</th>
              <th>% do Total</th>
            </tr>
          </thead>
          <tbody>
            {relatorio.topClientesPorReceita.map((item, index) => (
              <tr key={item.clienteId || index}>
                <td>{item.clienteNome}</td>
                <td style={{color: '#27ae60'}}>{formatCurrency(item.valorBruto)}</td>
                <td style={{color: '#27ae60'}}>{formatCurrency(item.valorLiquido)}</td>
                <td>{item.quantidade}</td>
                <td>{formatPercent(item.percentualDoTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Top 10 Fornecedores */}
      <h2>Top 10 Fornecedores por Despesa</h2>
      <div style={{marginBottom: '2rem'}}>
        <table className="table">
          <thead>
            <tr>
              <th>Fornecedor</th>
              <th>Valor Bruto</th>
              <th>Valor Líquido</th>
              <th>Quantidade</th>
              <th>% do Total</th>
            </tr>
          </thead>
          <tbody>
            {relatorio.topFornecedoresPorDespesa.map((item, index) => (
              <tr key={item.fornecedorId || index}>
                <td>{item.fornecedorNome}</td>
                <td style={{color: '#e74c3c'}}>{formatCurrency(item.valorBruto)}</td>
                <td style={{color: '#e74c3c'}}>{formatCurrency(item.valorLiquido)}</td>
                <td>{item.quantidade}</td>
                <td>{formatPercent(item.percentualDoTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Resultados por Projeto */}
      <h2>Resultados por Projeto</h2>
      <div style={{marginBottom: '2rem'}}>
        <table className="table">
          <thead>
            <tr>
              <th>Projeto</th>
              <th>Receitas</th>
              <th>Despesas</th>
              <th>Lucro</th>
              <th>Margem</th>
              <th>Qtd Transações</th>
            </tr>
          </thead>
          <tbody>
            {relatorio.resultadosPorProjeto.map((item, index) => (
              <tr key={item.projetoId || index}>
                <td>{item.projetoNome}</td>
                <td style={{color: '#27ae60'}}>{formatCurrency(item.totalReceitas)}</td>
                <td style={{color: '#e74c3c'}}>{formatCurrency(item.totalDespesas)}</td>
                <td style={{color: item.lucro >= 0 ? '#27ae60' : '#e74c3c', fontWeight: 'bold'}}>
                  {formatCurrency(item.lucro)}
                </td>
                <td>{formatPercent(item.margemLucro)}</td>
                <td>{item.quantidadeReceitas + item.quantidadeDespesas}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{padding: '1rem', background: '#f8f9fa', borderRadius: '4px', textAlign: 'center'}}>
        <p style={{margin: 0, color: '#666'}}>
          💡 Todos os cálculos e agrupamentos são processados no backend com filtros aplicados no banco de dados.
        </p>
      </div>
    </div>
  );
};

export default RelatoriosCompleto;
