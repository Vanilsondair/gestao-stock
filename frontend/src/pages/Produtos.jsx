import { useEffect, useState } from "react"; 
import DashboardLayout from "../layouts/DashboardLayout"; 
import {
  getProdutos,
  createProduto,
  updateProduto,
  deleteProduto,
} from "../services/api";

export default function Produtos() {
  const [produtos, setProdutos] = useState([]);
  const [categorias, setCategorias] = useState([
    { id: 1, nome: "Informática" },
    { id: 2, nome: "Eletrônicos" },
    { id: 3, nome: "Móveis" },
  ]);
  const [showModal, setShowModal] = useState(false);
  const [editingProduto, setEditingProduto] = useState(null);
  const [formData, setFormData] = useState({
    nome: "",
    categoria_id: 1,
    quantidade: 0,
    preco: 0,
    fornecedor: "",
  });

  const token = localStorage.getItem("token");

  useEffect(() => {
    loadProdutos();
  }, []);

  const loadProdutos = async () => {
    try {
      const res = await getProdutos(token);
      setProdutos(res.data);
    } catch (err) {
      console.error("Erro ao carregar produtos:", err);
    }
  };

  const handleSave = async (e) => {
  e.preventDefault();

  try {
    let produtoSalvo;

    if (editingProduto) {
      // Atualiza produto existente
      await updateProduto(token, editingProduto.id, formData);

      // Verifica diferença de quantidade
      const diff = formData.quantidade - editingProduto.quantidade;
      if (diff !== 0) {
        await fetch("/api/movimentos", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            produto_id: editingProduto.id,
            quantidade: Math.abs(diff),
            tipo: diff > 0 ? "entrada" : "saida",
          }),
        });
      }

    } else {
      // Cria novo produto
      const res = await createProduto(token, formData);
      produtoSalvo = res.data;

      // Registra movimento inicial (entrada)
      await fetch("/api/movimentos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          produto_id: produtoSalvo.id,
          quantidade: formData.quantidade,
          tipo: "entrada",
        }),
      });
    }

    // Atualiza lista
    const updated = await getProdutos(token);
    setProdutos(updated.data);

    // Fecha modal
    setShowModal(false);
  } catch (err) {
    console.error("Erro ao salvar produto:", err);
  }
};


  const handleEdit = (produto) => {
    setEditingProduto(produto);
    setFormData({
      nome: produto.nome || "",
      categoria_id: produto.categoria_id || 1,
      quantidade: produto.quantidade || 0,
      preco: produto.preco || 0,
      fornecedor: produto.fornecedor || "",
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Tem certeza que deseja excluir este produto?")) return;
    try {
      await deleteProduto(token, id);
      loadProdutos();
    } catch (err) {
      console.error("Erro ao deletar produto:", err);
      alert("Erro ao deletar produto.");
    }
  };

  return (
    <DashboardLayout>
      <h2 className="mb-4">Produtos</h2>

      <button
        onClick={() => setShowModal(true)}
        className="btn btn-success mb-3"
      >
        + Adicionar Produto
      </button>

      <div className="table-responsive">
        <table className="table table-striped table-hover">
          <thead className="table-light">
            <tr>
              <th>Nome</th>
              <th>Categoria</th>
              <th>Quantidade</th>
              <th>Preço</th>
              <th>Fornecedor</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {produtos.map((p) => (
              <tr key={p.id}>
                <td>{p.nome}</td>
                <td>{categorias.find(c => c.id === p.categoria_id)?.nome || "-"}</td>
                <td>{p.quantidade}</td>
                <td>{p.preco}</td>
                <td>{p.fornecedor}</td>
                <td className="d-flex gap-2">
                  <button
                    onClick={() => handleEdit(p)}
                    className="btn btn-primary btn-sm"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(p.id)}
                    className="btn btn-danger btn-sm"
                  >
                    Excluir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal show d-block" tabIndex="-1">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">{editingProduto ? "Editar Produto" : "Novo Produto"}</h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body">
                <input
                  type="text"
                  placeholder="Nome"
                  className="form-control mb-2"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                />
                <select
                  className="form-select mb-2"
                  value={formData.categoria_id}
                  onChange={(e) => setFormData({ ...formData, categoria_id: Number(e.target.value) })}
                >
                  {categorias.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  placeholder="Quantidade"
                  className="form-control mb-2"
                  value={formData.quantidade}
                  onChange={(e) => setFormData({ ...formData, quantidade: Number(e.target.value) })}
                />
                <input
                  type="number"
                  placeholder="Preço"
                  className="form-control mb-2"
                  value={formData.preco}
                  onChange={(e) => setFormData({ ...formData, preco: Number(e.target.value) })}
                />
                <input
                  type="text"
                  placeholder="Fornecedor"
                  className="form-control mb-2"
                  value={formData.fornecedor}
                  onChange={(e) => setFormData({ ...formData, fornecedor: e.target.value })}
                />
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
                <button className="btn btn-success" onClick={handleSave}>Salvar</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
