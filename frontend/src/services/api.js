import axios from "axios";

const API_URL = "http://localhost:3000/api"; // ajuste se necessário

const api = axios.create({
  baseURL: API_URL,
});



// POST novo produto
export const createProduto = async (token, produto) => {
  return axios.post(`${API_URL}/produtos`, produto, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

// PUT atualizar produto
export const updateProduto = async (token, id, produto) => {
  return axios.put(`${API_URL}/produtos/${id}`, produto, {
    headers: { Authorization: `Bearer ${token}` },
  });
};

// DELETE produto
export const deleteProduto = async (token, id) => {
  return axios.delete(`${API_URL}/produtos/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
};


export const login = async (email, senha) => {
  const response = await api.post("/usuarios/login", { email, senha });
 
  return response.data;

};

export const getProdutos = async (token) => {
  const response = await api.get("/produtos", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};
export const getUsuarios = async (token) => {
  const response = await api.get("/usuarios", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

export const getMovimentos = async (token) => {
  const response = await api.get("/movimentos", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};


export default api;
