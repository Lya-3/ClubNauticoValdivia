import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Badge, Table, Button, Tabs, Tab, Spinner, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

function PanelAdmin() {
  const {
    usuario,
    obtenerUsuariosRegistrados,
    obtenerCompras,
    obtenerDocumentos
  } = useAuth();

  const navigate = useNavigate();

  const [socios, setSocios] = useState([]);
  const [compras, setCompras] = useState([]);
  const [documentos, setDocumentos] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [errorCarga, setErrorCarga] = useState('');

  const cargarTodo = async () => {
    setCompras(obtenerCompras());
    setCargando(true);
    setErrorCarga('');

    try {
      const [usuariosData, docsData] = await Promise.all([
        obtenerUsuariosRegistrados(),
        obtenerDocumentos()
      ]);

      const listaLimpia = (Array.isArray(usuariosData) ? usuariosData : []).filter(
        (u) => !u.correo?.toLowerCase().includes('elamorestraicionero')
      );

      setSocios(listaLimpia);
      setDocumentos(Array.isArray(docsData) ? docsData : []);
    } catch (error) {
      setErrorCarga('No se pudieron cargar todos los datos desde el servidor.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarTodo();
  }, [usuario]);

  const ingresosTotales = compras.reduce((acc, c) => acc + Number(c.total || 0), 0);

  return (
    <Container className="py-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <h3 className="fw-bold mb-0">Panel de Administración</h3>
          <p className="text-muted small mb-0">
            Sesión activa: {usuario?.nombre} ({usuario?.correo})
          </p>
        </div>
        <Button variant="dark" size="sm" onClick={() => navigate('/vista-marina')}>
          Ir a Vista Marina (Muelles)
        </Button>
      </div>

      {errorCarga && (
        <Alert variant="warning" dismissible onClose={() => setErrorCarga('')}>
          {errorCarga}
        </Alert>
      )}

      {/* RESUMEN MÉTRICAS COMPACTAS */}
      <Row className="g-3 mb-4">
        <Col md={4}>
          <Card className="border-0 shadow-sm border-start border-4 border-primary">
            <Card.Body className="py-2 px-3 d-flex justify-content-between align-items-center">
              <div>
                <div className="text-muted small fw-semibold text-uppercase">Socios Registrados</div>
                <h4 className="fw-bold mb-0 text-primary">
                  {cargando ? <Spinner animation="border" size="sm" /> : socios.length}
                </h4>
              </div>
              <Badge bg="primary" className="px-2 py-1">Activos</Badge>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="border-0 shadow-sm border-start border-4 border-info">
            <Card.Body className="py-2 px-3 d-flex justify-content-between align-items-center">
              <div>
                <div className="text-muted small fw-semibold text-uppercase">Documentos Subidos</div>
                <h4 className="fw-bold mb-0 text-info">
                  {cargando ? <Spinner animation="border" size="sm" /> : documentos.length}
                </h4>
              </div>
              <Badge bg="info" text="dark" className="px-2 py-1">En archivo</Badge>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="border-0 shadow-sm border-start border-4 border-success">
            <Card.Body className="py-2 px-3 d-flex justify-content-between align-items-center">
              <div>
                <div className="text-muted small fw-semibold text-uppercase">Ingresos por Arriendos</div>
                <h4 className="fw-bold mb-0 text-success">${ingresosTotales.toLocaleString('es-CL')}</h4>
              </div>
              <Badge bg="success" className="px-2 py-1">{compras.length} boletas</Badge>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* PESTAÑAS DE GESTIÓN */}
      <Card className="border-0 shadow-sm">
        <Card.Body>
          <Tabs defaultActiveKey="documentos" className="mb-3">
            <Tab eventKey="documentos" title={`Documentos Subidos (${documentos.length})`}>
              {cargando ? (
                <div className="text-center py-4 text-muted small">
                  <Spinner animation="border" size="sm" className="me-2" />
                  Cargando documentos...
                </div>
              ) : documentos.length === 0 ? (
                <p className="text-muted py-3 mb-0">No hay documentos subidos por los socios aún.</p>
              ) : (
                <Table responsive hover className="align-middle small mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Socio / Velero</th>
                      <th>Tipo de Documento</th>
                      <th>Archivo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {documentos.map((doc) => (
                      <tr key={doc.id}>
                        <td>
                          <strong>{doc.nombreSocio}</strong>
                          <div className="small text-muted">{doc.velero}</div>
                        </td>
                        <td>{doc.tipo}</td>
                        <td className="text-muted">{doc.archivo}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Tab>

            <Tab eventKey="arriendos" title={`Arriendos y Boletas (${compras.length})`}>
              {compras.length === 0 ? (
                <p className="text-muted py-3 mb-0">No se han registrado arriendos aún.</p>
              ) : (
                <Table responsive hover className="align-middle small">
                  <thead className="table-light">
                    <tr>
                      <th>Boleta</th>
                      <th>Socio</th>
                      <th>Embarcación</th>
                      <th>Detalle Contratado</th>
                      <th>Fecha</th>
                      <th className="text-end">Monto</th>
                    </tr>
                  </thead>
                  <tbody>
                    {compras.map((c) => (
                      <tr key={c.id}>
                        <td className="fw-bold">{c.id}</td>
                        <td>
                          {c.nombreSocio}
                          <div className="small text-muted">{c.correoSocio}</div>
                        </td>
                        <td>{c.velero}</td>
                        <td>
                          {c.items.map((it, idx) => (
                            <div key={idx}>
                              <strong>{it.title}</strong>: {it.quantity} {it.amount} ({it.details})
                            </div>
                          ))}
                        </td>
                        <td>{c.fechaEmision}</td>
                        <td className="text-end fw-bold text-success">
                          ${c.total.toLocaleString('es-CL')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Tab>

            <Tab eventKey="socios" title={`Socios Registrados (${socios.length})`}>
              {cargando ? (
                <div className="text-center py-4 text-muted small">
                  <Spinner animation="border" size="sm" className="me-2" />
                  Cargando socios...
                </div>
              ) : socios.length === 0 ? (
                <p className="text-muted py-3 mb-0">Aún no hay socios registrados.</p>
              ) : (
                <Table responsive hover className="align-middle small">
                  <thead className="table-light">
                    <tr>
                      <th>Nombre</th>
                      <th>Correo</th>
                      <th>Teléfono</th>
                      <th>Dirección</th>
                      <th>Embarcación</th>
                    </tr>
                  </thead>
                  <tbody>
                    {socios.map((s, idx) => (
                      <tr key={s.rut || s.correo || idx}>
                        <td className="fw-semibold">{s.nombre}</td>
                        <td>{s.correo}</td>
                        <td>{s.telefono || '-'}</td>
                        <td>{s.direccion || '-'}</td>
                        <td>
                          <Badge bg="info" text="dark">
                            {s.velero || 'No especificada'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Tab>
          </Tabs>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default PanelAdmin;