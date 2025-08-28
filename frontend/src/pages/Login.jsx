import { useState } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";
import { FaUserCircle } from "react-icons/fa";

export default function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/usuarios/login", { email, senha });
      localStorage.setItem("token", res.data.token);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error || "Erro no login, tente novamente.");
    }
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center vh-100"
      style={{
        background: "linear-gradient(135deg, #324091ff, #092755ff)",
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="bg-white p-4 p-md-5 rounded shadow-lg text-center"
        style={{ minWidth: "350px", maxWidth: "400px", width: "100%" }}
      >
        {/* Logo/ícone */}
        <div className="mb-3 text-primary">
          <FaUserCircle size={60} />
        </div>

        {/* Títulos */}
        <h2 className="h4 fw-bold mb-1">Bem-vindo!</h2>
        <p className="text-muted mb-4">Acesse sua conta para continuar</p>

        {/* Erro */}
        {error && (
          <div className="alert alert-danger py-2">{error}</div>
        )}

        {/* Input Email */}
        <div className="mb-3 text-start">
          <label className="form-label fw-semibold">Email</label>
          <input
            type="email"
            placeholder="Digite seu email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="form-control"
            required
          />
        </div>

        {/* Input Senha */}
        <div className="mb-3 text-start">
          <label className="form-label fw-semibold">Senha</label>
          <input
            type="password"
            placeholder="Digite sua senha"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            className="form-control"
            required
          />
        </div>

        {/* Botão */}
        <button
          type="submit"
          className="btn btn-primary w-100 fw-semibold shadow-sm"
        >
          Entrar
        </button>

        {/* Link extra */}
        <div className="mt-3">
          <a href="#" className="text-decoration-none text-primary small">
            Esqueceu sua senha?
          </a>
        </div>
      </form>
    </div>
  );
}
