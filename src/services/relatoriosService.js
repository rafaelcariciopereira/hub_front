import api from './api';

/**
 * Serviço para consumir APIs de relatórios financeiros
 * Todos os cálculos são processados no backend
 */
const relatoriosService = {
  /**
   * Obtém indicadores financeiros gerais
   * @param {Object} params - Parâmetros opcionais (dataInicio, dataFim, categoriaId, contaId, etc)
   * @returns {Promise} Indicadores financeiros calculados
   */
  getIndicadores: async (params = {}) => {
    try {
      const response = await api.get('/relatorios/indicadores', { params });
      return response.data;
    } catch (error) {
      console.error('Erro ao obter indicadores:', error);
      throw error;
    }
  },

  /**
   * Obtém receitas agrupadas por categoria
   * @param {Object} params - Parâmetros (dataInicio, dataFim, page, pageSize, etc)
   * @returns {Promise} Receitas por categoria com paginação
   */
  getReceitasPorCategoria: async (params = {}) => {
    try {
      const response = await api.get('/relatorios/receitas-por-categoria', { params });
      return response.data;
    } catch (error) {
      console.error('Erro ao obter receitas por categoria:', error);
      throw error;
    }
  },

  /**
   * Obtém despesas agrupadas por categoria
   * @param {Object} params - Parâmetros (dataInicio, dataFim, page, pageSize, etc)
   * @returns {Promise} Despesas por categoria com paginação
   */
  getDespesasPorCategoria: async (params = {}) => {
    try {
      const response = await api.get('/relatorios/despesas-por-categoria', { params });
      return response.data;
    } catch (error) {
      console.error('Erro ao obter despesas por categoria:', error);
      throw error;
    }
  },

  /**
   * Obtém receitas agrupadas por cliente
   * @param {Object} params - Parâmetros (dataInicio, dataFim, page, pageSize, etc)
   * @returns {Promise} Receitas por cliente com paginação
   */
  getReceitasPorCliente: async (params = {}) => {
    try {
      const response = await api.get('/relatorios/receitas-por-cliente', { params });
      return response.data;
    } catch (error) {
      console.error('Erro ao obter receitas por cliente:', error);
      throw error;
    }
  },

  /**
   * Obtém despesas agrupadas por fornecedor
   * @param {Object} params - Parâmetros (dataInicio, dataFim, page, pageSize, etc)
   * @returns {Promise} Despesas por fornecedor com paginação
   */
  getDespesasPorFornecedor: async (params = {}) => {
    try {
      const response = await api.get('/relatorios/despesas-por-fornecedor', { params });
      return response.data;
    } catch (error) {
      console.error('Erro ao obter despesas por fornecedor:', error);
      throw error;
    }
  },

  /**
   * Obtém fluxo de caixa por conta
   * @param {Object} params - Parâmetros (dataInicio, dataFim, contaId, etc)
   * @returns {Promise} Fluxo de caixa com paginação
   */
  getFluxoCaixaPorConta: async (params = {}) => {
    try {
      const response = await api.get('/relatorios/fluxo-caixa-por-conta', { params });
      return response.data;
    } catch (error) {
      console.error('Erro ao obter fluxo de caixa:', error);
      throw error;
    }
  },

  /**
   * Obtém resultados financeiros por projeto
   * @param {Object} params - Parâmetros (dataInicio, dataFim, projetoId, etc)
   * @returns {Promise} Resultados por projeto com paginação
   */
  getResultadosPorProjeto: async (params = {}) => {
    try {
      const response = await api.get('/relatorios/resultados-por-projeto', { params });
      return response.data;
    } catch (error) {
      console.error('Erro ao obter resultados por projeto:', error);
      throw error;
    }
  },

  /**
   * Obtém relatório completo com todos os indicadores e análises
   * Este endpoint retorna um dashboard completo
   * @param {Object} params - Parâmetros opcionais de filtro
   * @returns {Promise} Relatório completo
   */
  getRelatorioCompleto: async (params = {}) => {
    try {
      const response = await api.get('/relatorios/completo', { params });
      console.log(response.data)
      return response.data;
    } catch (error) {
      console.error('Erro ao obter relatório completo:', error);
      throw error;
    }
  }
};

export default relatoriosService;
