import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [form, setForm] = useState({
    nome: "",
    email: "",
    senha: "",
    cargo: "funcionario",
    role: "usuario",
  });
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    fetchUsuarios();
  }, []);

  const fetchUsuarios = () => {
    const token = localStorage.getItem("token");
    fetch("http://localhost:3000/api/usuarios", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setUsuarios(data))
      .catch((err) => console.error(err));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");

    try {
      const method = editId ? "PUT" : "POST";
      const url = editId
        ? `http://localhost:3000/api/usuarios/${editId}`
        : "http://localhost:3000/api/usuarios";

      const body = { ...form };
      if (editId && !form.senha) delete body.senha;

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw await res.json();

      await fetchUsuarios();
      setForm({ nome: "", email: "", senha: "", cargo: "funcionario", role: "usuario" });
      setEditId(null);
    } catch (err) {
      console.error("Erro ao salvar usuário:", err);
    }
  };

  const handleEdit = (usuario) => {
    setForm({
      nome: usuario.nome,
      email: usuario.email,
      senha: "",
      cargo: usuario.cargo,
      role: usuario.role,
    });
    setEditId(usuario.id);
  };

  const handleDelete = async (id) => {
    if (!confirm("Tem certeza que deseja excluir este usuário?")) return;
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`http://localhost:3000/api/usuarios/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw await res.json();
      fetchUsuarios();
    } catch (err) {
      console.error("Erro ao excluir usuário:", err);
    }
  };

  return (
    <DashboardLayout>
      <h1 className="mb-4">Usuários</h1>

      {/* Formulário */}
      <form onSubmit={handleSubmit} className="mb-4 row g-2">
        <div className="col-md-3">
          <input
            type="text"
            placeholder="Nome"
            value={form.nome}
            onChange={(e) => setForm({ ...form, nome: e.target.value })}
            className="form-control"
            required
          />
        </div>
        <div className="col-md-3">
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="form-control"
            required
          />
        </div>
        <div className="col-md-2">
          <input
            type="password"
            placeholder="Senha"
            value={form.senha}
            onChange={(e) => setForm({ ...form, senha: e.target.value })}
            className="form-control"
            required={!editId}
          />
        </div>
        <div className="col-md-2">
          <select
            value={form.cargo}
            onChange={(e) => setForm({ ...form, cargo: e.target.value })}
            className="form-select"
          >
            <option value="funcionario">Funcionario</option>
            <option value="gerente">Gerente</option>
            <option value="estoquista">Estoquista</option>
          </select>
        </div>
        <div className="col-md-2">
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="form-select"
          >
            <option value="usuario">Usuário</option>
            <option value="admin">Administrador</option>
          </select>
        </div>
        <div className="col-md-12">
          <button type="submit" className="btn btn-primary">
            {editId ? "Atualizar" : "Adicionar"}
          </button>
        </div>
      </form>

      {/* Tabela */}
      <div className="table-responsive">
        <table className="table table-striped table-hover">
          <thead className="table-light">
            <tr>
              <th>ID</th>
              <th>Nome</th>
              <th>Email</th>
              <th>Cargo</th>
              <th>Role</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.nome}</td>
                <td>{u.email}</td>
                <td>{u.cargo}</td>
                <td>{u.role}</td>
                <td className="d-flex gap-2">
                  <button
                    onClick={() => handleEdit(u)}
                    className="btn btn-warning btn-sm"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(u.id)}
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
    </DashboardLayout>
  );
}
