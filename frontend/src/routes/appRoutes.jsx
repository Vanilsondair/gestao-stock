import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "../pages/Dashboard";
import Login from "../pages/Login";
import Usuarios from "../pages/Usuarios";
import Produtos from "../pages/Produtos";
import Movimentos from "../pages/Movimentos";

function PrivateRoute({ children }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" />;
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="*" element={<Navigate to="/" />} />

        <Route path="/login" element={<Login />} />

        <Route
          path="/"
          element={<PrivateRoute><Dashboard /></PrivateRoute>}
        />
        <Route
          path="/usuarios"
          element={<PrivateRoute><Usuarios /></PrivateRoute>}
        />
        <Route
          path="/produtos"
          element={<PrivateRoute><Produtos /></PrivateRoute>}
        />
        <Route
          path="/movimentos"
          element={<PrivateRoute><Movimentos /></PrivateRoute>}
        />
      </Routes>
    </BrowserRouter>
  );
}
