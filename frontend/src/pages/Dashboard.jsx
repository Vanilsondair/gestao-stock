import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import { FaBoxOpen, FaExclamationTriangle, FaUsers, FaHistory } from "react-icons/fa";
import { Container, Row, Col, Card } from "react-bootstrap";
import axios from "axios";

export default function Dashboard() {
  const [totais, setTotais] = useState({
    produtos: 0,
    produtosEmFalta: 0,
    usuarios: 0,
    movimentosRecentes: 0,
  });

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const headers = { Authorization: `Bearer ${token}` };

        const [produtosRes, faltaRes, usuariosRes, movimentosRes] = await Promise.all([
          axios.get("/api/produtos", { headers }),
         axios.get("/api/relatorios/stock-baixo?limite=5", { headers }),
          axios.get("/api/usuarios", { headers }),
          axios.get("/api/relatorios/movimentos?limit=5", { headers }), // limite no back ou no front
        ]);

        setTotais({
          produtos: produtosRes.data.total || produtosRes.data.length,
          produtosEmFalta: faltaRes.data.length,
          usuarios: usuariosRes.data.length,
          movimentosRecentes: movimentosRes.data.length,
        });
      } catch (err) {
        console.error("Erro ao carregar dados do dashboard:", err);
      }
    };

    fetchData();
  }, [token]);

  return (
    <DashboardLayout>
      <Container fluid className="py-4">
        <h1 className="fw-bold mb-4">Dashboard</h1>

        <Row className="g-4">
          <Col xs={12} sm={6} lg={3}>
            <Card className="shadow-sm h-100">
              <Card.Body className="d-flex align-items-center gap-3">
                <FaBoxOpen className="text-primary fs-1" />
                <div>
                  <h5 className="fw-semibold">Total de Produtos</h5>
                  <p className="fs-4 mb-0">{totais.produtos}</p>
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col xs={12} sm={6} lg={3}>
            <Card className="shadow-sm h-100">
              <Card.Body className="d-flex align-items-center gap-3">
                <FaExclamationTriangle className="text-warning fs-1" />
                <div>
                  <h5 className="fw-semibold">Produtos em Falta</h5>
                  <p className="fs-4 mb-0">{totais.produtosEmFalta}</p>
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col xs={12} sm={6} lg={3}>
            <Card className="shadow-sm h-100">
              <Card.Body className="d-flex align-items-center gap-3">
                <FaUsers className="text-success fs-1" />
                <div>
                  <h5 className="fw-semibold">Total de Usuários</h5>
                  <p className="fs-4 mb-0">{totais.usuarios}</p>
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col xs={12} sm={6} lg={3}>
            <Card className="shadow-sm h-100">
              <Card.Body className="d-flex align-items-center gap-3">
                <FaHistory className="text-purple fs-1" />
                <div>
                  <h5 className="fw-semibold">Movimentos Recentes</h5>
                  <p className="fs-4 mb-0">{totais.movimentosRecentes}</p>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </DashboardLayout>
  );
}
