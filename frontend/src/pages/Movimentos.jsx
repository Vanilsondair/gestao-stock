import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";

export default function Movimentos() {
  const [movimentos, setMovimentos] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch("http://localhost:3000/api/movimentos", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(data => setMovimentos(data.data || []))
      .catch(err => console.error(err));
  }, []);

  return (
    <DashboardLayout>
      <h1 className="mb-4">Movimentos</h1>
      <div className="table-responsive bg-white rounded shadow p-3">
        <table className="table table-striped table-hover mb-0">
          <thead className="table-light">
            <tr>
              <th>ID</th>
              <th>Produto</th>
              <th>Usuário</th>
              <th>Tipo</th>
              <th>Quantidade</th>
              <th>Data</th>
            </tr>
          </thead>
          <tbody>
            {movimentos.map(m => (
              <tr key={m.id}>
                <td>{m.id}</td>
                <td>{m.produto}</td>
                <td>{m.usuario}</td>
                <td>{m.tipo}</td>
                <td>{m.quantidade}</td>
                <td>
  <span className={`badge ${m.tipo === "entrada" ? "bg-success" : "bg-danger"}`}>
    {m.tipo}
  </span>
</td>

                <td>{new Date(m.data_movimento).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
