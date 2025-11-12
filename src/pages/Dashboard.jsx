import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import relatoriosService from '../services/relatoriosService';

const Dashboard = () => {
  const [indicadores, setIndicadores] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadIndicadores();
  }, []);

  const loadIndicadores = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('🔄 Carregando indicadores...');

      // Busca indicadores do mês atual (backend define automaticamente)
      const data = await relatoriosService.getIndicadores();
      console.log('✅ Indicadores recebidos:', data);

      setIndicadores(data);
    } catch (error) {
      console.error('❌ Erro ao carregar indicadores:', error);
      console.error('Detalhes do erro:', error.response?.data || error.message);

      let errorMessage = 'Erro ao carregar os dados do dashboard';
      if (error.response?.status === 401) {
        errorMessage = 'Sessão expirada. Por favor, faça login novamente.';
      } else if (error.response?.status === 500) {
        errorMessage = 'Erro no servidor. Verifique se há dados cadastrados.';
      } else if (error.message === 'Network Error') {
        errorMessage = 'Erro de conexão. Verifique se o backend está rodando em http://localhost:5000';
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Carregando dashboard...</div>;
  }

  if (error) {
    return (
      <div>
        <h1>Dashboard</h1>
        <div className="error-message" style={{color: '#e74c3c', padding: '1rem', background: '#ffe0e0', borderRadius: '4px'}}>
          {error}
        </div>
      </div>
    );
  }

  if (!indicadores) {
    return <div>Nenhum dado disponível</div>;
  }

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatPercent = (value) => {
    return `${value.toFixed(2)}%`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  return (
    <div>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem'}}>
        <div>
          <h1 style={{marginBottom: '0.5rem'}}>Dashboard Financeiro</h1>
          <p style={{color: '#666', margin: 0}}>
            Período: {formatDate(indicadores.periodo.dataInicio)} a {formatDate(indicadores.periodo.dataFim)}
            ({indicadores.periodo.diasNoPeríodo} dias)
          </p>
        </div>
        <Link to="/relatorios" className="btn btn-primary">
          Ver Relatórios Completos
        </Link>
      </div>

      {/* Indicadores Principais */}
      <div className="dashboard-grid">
        <div className="dashboard-card">
          <h3>Receita Total Bruta</h3>
          <div className="value" style={{color: '#27ae60'}}>
            {formatCurrency(indicadores.receitaTotalBruta)}
          </div>
          <small style={{color: '#666'}}>
            {indicadores.quantidadeReceitas} receitas
          </small>
        </div>

        <div className="dashboard-card">
          <h3>Receita Total Líquida</h3>
          <div className="value" style={{color: '#27ae60'}}>
            {formatCurrency(indicadores.receitaTotalLiquida)}
          </div>
          <small style={{color: '#666'}}>
            Após impostos e taxas
          </small>
        </div>

        <div className="dashboard-card">
          <h3>Despesa Total Bruta</h3>
          <div className="value" style={{color: '#e74c3c'}}>
            {formatCurrency(indicadores.despesaTotalBruta)}
          </div>
          <small style={{color: '#666'}}>
            {indicadores.quantidadeDespesas} despesas
          </small>
        </div>

        <div className="dashboard-card">
          <h3>Despesa Total Líquida</h3>
          <div className="value" style={{color: '#e74c3c'}}>
            {formatCurrency(indicadores.despesaTotalLiquida)}
          </div>
          <small style={{color: '#666'}}>
            Após impostos
          </small>
        </div>
      </div>

      {/* Lucro e Margens */}
      <h2 style={{marginTop: '2rem', marginBottom: '1rem'}}>Resultados</h2>
      <div className="dashboard-grid">
        <div className="dashboard-card">
          <h3>Lucro Bruto</h3>
          <div className="value" style={{color: indicadores.lucroBruto >= 0 ? '#27ae60' : '#e74c3c'}}>
            {formatCurrency(indicadores.lucroBruto)}
          </div>
          <small style={{color: '#666'}}>
            Margem: {formatPercent(indicadores.margemBruta)}
          </small>
        </div>

        <div className="dashboard-card">
          <h3>Lucro Líquido</h3>
          <div className="value" style={{color: indicadores.lucroLiquido >= 0 ? '#27ae60' : '#e74c3c'}}>
            {formatCurrency(indicadores.lucroLiquido)}
          </div>
          <small style={{color: '#666'}}>
            Margem: {formatPercent(indicadores.margemLiquida)}
          </small>
        </div>

        <div className="dashboard-card">
          <h3>Impostos e Taxas</h3>
          <div className="value" style={{color: '#9b59b6'}}>
            {formatCurrency(indicadores.impostosReceitaTotal + indicadores.taxasReceitaTotal + indicadores.impostosDespesaTotal)}
          </div>
          <small style={{color: '#666'}}>
            Total de tributos
          </small>
        </div>

        <div className="dashboard-card">
          <h3>Margem Líquida</h3>
          <div className="value" style={{color: indicadores.margemLiquida >= 0 ? '#27ae60' : '#e74c3c'}}>
            {formatPercent(indicadores.margemLiquida)}
          </div>
          <small style={{color: '#666'}}>
            Eficiência financeira
          </small>
        </div>
      </div>

      {/* Status de Pagamentos */}
      <h2 style={{marginTop: '2rem', marginBottom: '1rem'}}>Fluxo de Caixa</h2>
      <div className="dashboard-grid">
        <div className="dashboard-card">
          <h3>Receitas Recebidas</h3>
          <div className="value" style={{color: '#27ae60'}}>
            {formatCurrency(indicadores.receitasRecebidas)}
          </div>
          <small style={{color: '#666'}}>
            Valores efetivados
          </small>
        </div>

        <div className="dashboard-card">
          <h3>Receitas Pendentes</h3>
          <div className="value" style={{color: '#f39c12'}}>
            {formatCurrency(indicadores.receitasPendentes)}
          </div>
          <small style={{color: '#666'}}>
            A receber
          </small>
        </div>

        <div className="dashboard-card">
          <h3>Despesas Pagas</h3>
          <div className="value" style={{color: '#e74c3c'}}>
            {formatCurrency(indicadores.despesasPagas)}
          </div>
          <small style={{color: '#666'}}>
            Valores efetivados
          </small>
        </div>

        <div className="dashboard-card">
          <h3>Despesas Pendentes</h3>
          <div className="value" style={{color: '#f39c12'}}>
            {formatCurrency(indicadores.despesasPendentes)}
          </div>
          <small style={{color: '#666'}}>
            A pagar
          </small>
        </div>
      </div>

      <div style={{marginTop: '2rem', padding: '1rem', background: '#f8f9fa', borderRadius: '4px', textAlign: 'center'}}>
        <p style={{margin: 0, color: '#666'}}>
          💡 Todos os cálculos são processados no backend.
          <Link to="/relatorios" style={{marginLeft: '0.5rem'}}>
            Acesse relatórios detalhados →
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
