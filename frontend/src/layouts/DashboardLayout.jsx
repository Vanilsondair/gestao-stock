import { NavLink } from "react-router-dom";
import { FaTachometerAlt, FaUsers, FaBoxOpen, FaExchangeAlt } from "react-icons/fa";

export default function DashboardLayout({ children }) {
  const links = [
    { name: "Dashboard", path: "/", icon: <FaTachometerAlt /> },
    { name: "Usuários", path: "/usuarios", icon: <FaUsers /> },
    { name: "Produtos", path: "/produtos", icon: <FaBoxOpen /> },
    { name: "Movimentos", path: "/movimentos", icon: <FaExchangeAlt /> },
  ];

  return (
    <div className="d-flex">
      {/* Sidebar fixa */}
      <aside
        className="bg-dark text-white d-flex flex-column"
        style={{
          width: "250px",
          height: "100vh",
          position: "fixed",
          top: 0,
          left: 0,
        }}
      >
        <div className="p-3">
          <h2 className="fs-4 fw-bold border-bottom pb-3">Meu Estoque</h2>
          <nav className="nav flex-column mt-3">
            {links.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                className={({ isActive }) =>
                  `nav-link d-flex align-items-center gap-2 rounded px-3 py-2 ${
                    isActive ? "bg-secondary text-white fw-bold" : "text-light"
                  }`
                }
              >
                {link.icon} {link.name}
              </NavLink>
            ))}
          </nav>
        </div>
      </aside>

      {/* Área principal */}
      <div
        className="flex-grow-1 d-flex flex-column"
        style={{
          marginLeft: "250px", // espaço da sidebar
          minHeight: "100vh",
          backgroundColor: "#faf9f8ff",
        }}
      >
        {/* Header fixo */}
        <header
          className="d-flex justify-content-between align-items-center bg-dark text-white shadow-sm px-3 py-2 border-bottom"
          style={{
            position: "fixed",
            top: 0,
            left: "250px", // alinha com a sidebar
            right: 0,
            height: "60px",
            zIndex: 1000,
          }}
        >
          <h1 className="h5 fw-bold m-0">Painel Administrativo</h1>
          <div className="d-flex align-items-center gap-2">
            <span>👋 Olá, Admin</span>
            <button className="btn btn-danger btn-sm">Sair</button>
          </div>
        </header>

        {/* Conteúdo com espaço abaixo do header */}
        <main
          className="flex-grow-1 overflow-auto p-3"
          style={{ marginTop: "60px" }}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
