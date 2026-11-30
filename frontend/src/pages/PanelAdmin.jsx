import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Badge, Table, Button, Tabs, Tab, Form, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

function PanelAdmin() {
  const {
    usuario,
    obtenerUsuariosRegistrados,
    obtenerCompras,
    obtenerDocumentos,
    actualizarEstadoDocumento
  } = useAuth();

  const navigate = useNavigate();

  const [socios, setSocios] = useState([]);
  const [compras, setCompras] = useState([]);
  const [documentos, setDocumentos] = useState([]);
  const [observaciones, setObservaciones] = useState({});
  const [mensajeFeedback, setMensajeFeedback] = useState(null);

  const cargarTodo = () => {
    const listaLimpia = obtenerUsuariosRegistrados().filter(
      (u) => !u.correo?.toLowerCase().includes('elamorestacionero')
    );
    setSocios(listaLimpia);
    setCompras(obtenerCompras());
    setDocumentos(obtenerDocumentos());
  };

  useEffect(() => {
    cargarTodo();
  }, []);

  const manejarRevisionDoc = (doc, nuevoEstado) => {
    const obsTexto = (observaciones[doc.id] || '').trim();
    const obsFinal =
      obsTexto || (nuevoEstado === 'Aprobado' ? 'Documentación conforme' : 'Documento ilegible o vencido');

    actualizarEstadoDocumento(doc.id, nuevoEstado, obsFinal);

    setObservaciones((prev) => {
      const copia = { ...prev };
      delete copia[doc.id];
      return copia;
    });

    setMensajeFeedback({
      tipo: nuevoEstado === 'Aprobado' ? 'success' : 'warning',
      texto: `Documento "${doc.tipo}" de ${doc.nombreSocio} marcado como ${nuevoEstado}.`
    });

    cargarTodo();
  };

  const docsPendientes = documentos.filter((d) => d.estado === 'Pendiente');
  const docsRevisados = documentos.filter((d) => d.estado !== 'Pendiente');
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

      {/* RESUMEN MÉTRICAS COMPACTAS */}
      <Row className="g-3 mb-4">
        <Col md={4}>
          <Card className="border-0 shadow-sm border-start border-4 border-primary">
            <Card.Body className="py-2 px-3 d-flex justify-content-between align-items-center">
              <div>
                <div className="text-muted small fw-semibold text-uppercase">Socios Registrados</div>
                <h4 className="fw-bold mb-0 text-primary">{socios.length}</h4>
              </div>
              <Badge bg="primary" className="px-2 py-1">Activos</Badge>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="border-0 shadow-sm border-start border-4 border-warning">
            <Card.Body className="py-2 px-3 d-flex justify-content-between align-items-center">
              <div>
                <div className="text-muted small fw-semibold text-uppercase">Documentos Pendientes</div>
                <h4 className="fw-bold mb-0 text-warning">{docsPendientes.length}</h4>
              </div>
              <Badge bg="warning" text="dark" className="px-2 py-1">Por revisar</Badge>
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
            <Tab
              eventKey="documentos"
              title={`Revisión de Documentos (${docsPendientes.length} pendientes)`}
            >
              {mensajeFeedback && (
                <Alert
                  variant={mensajeFeedback.tipo}
                  dismissible
                  onClose={() => setMensajeFeedback(null)}
                  className="py-2 small"
                >
                  {mensajeFeedback.texto}
                </Alert>
              )}

              <h6 className="fw-bold text-secondary mb-2">
                Pendientes de Revisión ({docsPendientes.length})
              </h6>
              {docsPendientes.length === 0 ? (
                <Alert variant="light" className="border text-muted small mb-4">
                  No hay documentos pendientes por revisar en este momento.
                </Alert>
              ) : (
                <Table responsive hover className="align-middle small mb-4">
                  <thead className="table-light">
                    <tr>
                      <th>Socio / Velero</th>
                      <th>Documento</th>
                      <th>Archivo</th>
                      <th>Observación</th>
                      <th className="text-end">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {docsPendientes.map((doc) => (
                      <tr key={doc.id}>
                        <td>
                          <strong>{doc.nombreSocio}</strong>
                          <div className="small text-muted">{doc.velero}</div>
                        </td>
                        <td>{doc.tipo}</td>
                        <td className="text-muted">{doc.archivo}</td>
                        <td style={{ minWidth: '200px' }}>
                          <Form.Control
                            size="sm"
                            type="text"
                            placeholder="Agregar nota..."
                            value={observaciones[doc.id] || ''}
                            onChange={(e) =>
                              setObservaciones({ ...observaciones, [doc.id]: e.target.value })
                            }
                          />
                        </td>
                        <td className="text-end text-nowrap">
                          <div className="d-flex justify-content-end gap-1">
                            <Button
                              size="sm"
                              variant="success"
                              onClick={() => manejarRevisionDoc(doc, 'Aprobado')}
                            >
                              Aprobar
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => manejarRevisionDoc(doc, 'Rechazado')}
                            >
                              Rechazar
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}

              {docsRevisados.length > 0 && (
                <>
                  <h6 className="fw-bold text-secondary mb-2">
                    Historial Revisado ({docsRevisados.length})
                  </h6>
                  <Table responsive hover className="align-middle small mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Socio / Velero</th>
                        <th>Documento</th>
                        <th>Archivo</th>
                        <th>Estado</th>
                        <th>Observación Registrada</th>
                      </tr>
                    </thead>
                    <tbody>
                      {docsRevisados.map((doc) => (
                        <tr key={doc.id}>
                          <td>
                            <strong>{doc.nombreSocio}</strong>
                            <div className="small text-muted">{doc.velero}</div>
                          </td>
                          <td>{doc.tipo}</td>
                          <td className="text-muted">{doc.archivo}</td>
                          <td>
                            <Badge bg={doc.estado === 'Aprobado' ? 'success' : 'danger'}>
                              {doc.estado}
                            </Badge>
                          </td>
                          <td className="text-muted">{doc.observacion || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </>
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
              {socios.length === 0 ? (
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
                      <tr key={idx}>
                        <td className="fw-semibold">{s.nombre}</td>
                        <td>{s.correo}</td>
                        <td>{s.telefono || '-'}</td>
                        <td>{s.direccion || '-'}</td>
                        <td><Badge bg="info" text="dark">{s.velero}</Badge></td>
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