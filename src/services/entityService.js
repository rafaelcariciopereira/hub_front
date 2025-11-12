import api from './api';

// Factory function para criar serviços CRUD genéricos
const createEntityService = (endpoint) => ({
  async getAll(params = {}) {
    const response = await api.get(`/${endpoint}`, { params });
    return response.data;
  },

  async getById(id) {
    const response = await api.get(`/${endpoint}/${id}`);
    return response.data;
  },

  async create(data) {
    const response = await api.post(`/${endpoint}`, data);
    return response.data;
  },

  async update(id, data) {
    const response = await api.put(`/${endpoint}/${id}`, data);
    return response.data;
  },

  async delete(id) {
    console.log("receita id:" , id)
    await api.delete(`/${endpoint}/${id}`);
  }
});

export const categoriaService = createEntityService('categorias');
export const clienteService = createEntityService('clientes');
export const fornecedorService = createEntityService('fornecedores');
export const contaService = createEntityService('contas');
export const receitaService = createEntityService('receitas');
export const despesaService = createEntityService('despesas');
export const projetoService = createEntityService('projetos');
export const RelatorioService = createEntityService('relatorio');
