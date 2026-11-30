import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Badge, Table, Form, Button, Alert, Modal, Spinner } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

const TIPOS_DOCUMENTO = [
  'Certificado de Matrícula de la Embarcación',
  'Póliza de Seguro Náutico Vigente',
  'Licencia de Patrón Deportivo de Bahía / Costero',
  'Certificado de Navegabilidad al Día'
];

function MiPerfil() {
  const { usuario, obtenerCompras, subirDocumentoSocio, obtenerDocumentos } = useAuth();
  const navigate = useNavigate();

  const [compras, setCompras] = useState([]);
  const [documentos, setDocumentos] = useState([]);
  const [cargandoDocs, setCargandoDocs] = useState(false);
  const [subiendoDoc, setSubiendoDoc] = useState(false);
  const [tipoDoc, setTipoDoc] = useState(TIPOS_DOCUMENTO[0]);
  const [archivoNombre, setArchivoNombre] = useState('');
  const [mensajeDoc, setMensajeDoc] = useState(null);
  const [boletaSeleccionada, setBoletaSeleccionada] = useState(null);

  const cargarDatos = async () => {
    setCompras(obtenerCompras());
    setCargandoDocs(true);
    try {
      const docs = await obtenerDocumentos();
      setDocumentos(Array.isArray(docs) ? docs : []);
    } catch (error) {
      setMensajeDoc({
        tipo: 'danger',
        texto: 'No se pudieron cargar los documentos. Intenta recargar la página.'
      });
    } finally {
      setCargandoDocs(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, [usuario]);

  const manejarSubidaDoc = async (e) => {
    e.preventDefault();
    setMensajeDoc(null);

    if (!archivoNombre.trim()) {
      setMensajeDoc({ tipo: 'danger', texto: 'Selecciona un archivo PDF o imagen antes de subir.' });
      return;
    }

    const form = e.target;
    setSubiendoDoc(true);
    try {
      await subirDocumentoSocio(tipoDoc, archivoNombre.trim());
      setArchivoNombre('');
      form.reset();
      await cargarDatos();
      setMensajeDoc({
        tipo: 'success',
        texto: 'Documento subido correctamente. Ya está disponible para visualización de administración.'
      });
    } catch (error) {
      setMensajeDoc({
        tipo: 'danger',
        texto: 'Ocurrió un error al subir el documento. Intenta nuevamente.'
      });
    } finally {
      setSubiendoDoc(false);
    }
  };

  return (
    <Container className="py-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
        <div>
          <h2 className="fw-bold mb-0">Panel del Socio</h2>
          <p className="text-muted mb-0">Bienvenido, {usuario?.nombre}</p>
        </div>
        <Button variant="primary" onClick={() => navigate('/arriendos')}>
          + Nuevo Arriendo o Servicio
        </Button>
      </div>

      {/* FICHA DEL SOCIO Y EMBARCACIÓN */}
      <Row className="g-4 mb-4">
        <Col lg={5}>
          <Card className="h-100 shadow-sm border-0">
            <Card.Header className="bg-dark text-white fw-semibold">
              Mis Datos y Embarcación
            </Card.Header>
            <Card.Body>
              <p className="mb-2"><strong>Nombre:</strong> {usuario?.nombre}</p>
              <p className="mb-2"><strong>Correo:</strong> {usuario?.correo}</p>
              <p className="mb-2"><strong>Teléfono:</strong> {usuario?.telefono || 'No registrado'}</p>
              <p className="mb-2"><strong>Dirección:</strong> {usuario?.direccion || 'No registrada'}</p>
              <hr />
              <p className="mb-1"><strong>Embarcación Registrada:</strong></p>
              <Badge bg="info" text="dark" className="fs-6 text-wrap text-start">
                {usuario?.velero || 'Sin embarcación asignada'}
              </Badge>
            </Card.Body>
          </Card>
        </Col>

        {/* SUBIDA DE DOCUMENTACIÓN */}
        <Col lg={7}>
          <Card className="h-100 shadow-sm border-0">
            <Card.Header className="bg-dark text-white fw-semibold">
              Documentación Náutica
            </Card.Header>
            <Card.Body>
              {mensajeDoc && (
                <Alert variant={mensajeDoc.tipo} dismissible onClose={() => setMensajeDoc(null)}>
                  {mensajeDoc.texto}
                </Alert>
              )}

              <Form onSubmit={manejarSubidaDoc} className="mb-4">
                <Row className="g-2 align-items-end">
                  <Col md={6}>
                    <Form.Label className="small fw-semibold">Tipo de Documento</Form.Label>
                    <Form.Select
                      value={tipoDoc}
                      onChange={(e) => setTipoDoc(e.target.value)}
                      disabled={subiendoDoc}
                    >
                      {TIPOS_DOCUMENTO.map((doc) => (
                        <option key={doc} value={doc}>{doc}</option>
                      ))}
                    </Form.Select>
                  </Col>
                  <Col md={4}>
                    <Form.Label className="small fw-semibold">Archivo (PDF / JPG)</Form.Label>
                    <Form.Control
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => setArchivoNombre(e.target.files[0]?.name || '')}
                      disabled={subiendoDoc}
                    />
                  </Col>
                  <Col md={2}>
                    <Button type="submit" variant="success" className="w-100" disabled={subiendoDoc}>
                      {subiendoDoc ? <Spinner animation="border" size="sm" /> : 'Subir'}
                    </Button>
                  </Col>
                </Row>
              </Form>

              {cargandoDocs ? (
                <div className="text-center py-3 text-muted small">
                  <Spinner animation="border" size="sm" className="me-2" />
                  Cargando documentos...
                </div>
              ) : documentos.length === 0 ? (
                <p className="text-muted small mb-0">Aún no has subido documentos de tu embarcación.</p>
              ) : (
                <Table responsive hover size="sm" className="mb-0">
                  <thead>
                    <tr>
                      <th>Documento</th>
                      <th>Archivo</th>
                      <th>Fecha de Subida</th>
                    </tr>
                  </thead>
                  <tbody>
                    {documentos.map((doc) => (
                      <tr key={doc.id}>
                        <td>{doc.tipo}</td>
                        <td className="text-muted small">{doc.archivo}</td>
                        <td>{doc.fechaSubida}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* HISTORIAL DE ARRIENDOS Y BOLETAS */}
      <Card className="shadow-sm border-0">
        <Card.Header className="bg-dark text-white fw-semibold">
          Mis Arriendos, Servicios y Boletas ({compras.length})
        </Card.Header>
        <Card.Body>
          {compras.length === 0 ? (
            <div className="text-center py-4">
              <p className="text-muted mb-3">Aún no tienes arriendos de muelles, almacenes ni servicios contratados.</p>
              <Button variant="outline-primary" onClick={() => navigate('/arriendos')}>
                Explorar Arriendos
              </Button>
            </div>
          ) : (
            <Table responsive hover className="align-middle mb-0">
              <thead>
                <tr>
                  <th>N° Boleta</th>
                  <th>Fecha Emisión</th>
                  <th>Servicios / Espacios</th>
                  <th>Total Pagado</th>
                  <th>Estado</th>
                  <th className="text-end">Comprobante</th>
                </tr>
              </thead>
              <tbody>
                {compras.map((orden) => (
                  <tr key={orden.id}>
                    <td className="fw-bold">{orden.id}</td>
                    <td>{orden.fechaEmision}</td>
                    <td>
                      {orden.items.map((it, i) => (
                        <div key={i} className="small">
                          <strong>{it.title}</strong> ({it.quantity} {it.amount}) — {it.details}
                        </div>
                      ))}
                    </td>
                    <td className="fw-bold text-primary">${orden.total.toLocaleString('es-CL')}</td>
                    <td><Badge bg="success">{orden.estado}</Badge></td>
                    <td className="text-end">
                      <Button
                        size="sm"
                        variant="outline-dark"
                        onClick={() => setBoletaSeleccionada(orden)}
                      >
                        Ver Boleta
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      {/* MODAL DETALLE BOLETA */}
      <Modal show={!!boletaSeleccionada} onHide={() => setBoletaSeleccionada(null)} centered>
        <Modal.Header closeButton className="bg-dark text-white">
          <Modal.Title>Boleta {boletaSeleccionada?.id}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {boletaSeleccionada && (
            <>
              <p className="mb-1"><strong>Socio:</strong> {boletaSeleccionada.nombreSocio}</p>
              <p className="mb-1"><strong>Embarcación:</strong> {boletaSeleccionada.velero}</p>
              <p className="mb-3"><strong>Fecha:</strong> {boletaSeleccionada.fechaEmision}</p>
              <Table bordered size="sm">
                <thead>
                  <tr>
                    <th>Ítem</th>
                    <th>Detalle</th>
                    <th className="text-end">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {boletaSeleccionada.items.map((it, idx) => (
                    <tr key={idx}>
                      <td>{it.title} ({it.quantity} {it.amount})</td>
                      <td>{it.details}</td>
                      <td className="text-end">${it.total.toLocaleString('es-CL')}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
              <h5 className="text-end fw-bold mt-3">
                Total Pagado: ${boletaSeleccionada.total.toLocaleString('es-CL')}
              </h5>
            </>
          )}
        </Modal.Body>
      </Modal>
    </Container>
  );
}

export default MiPerfil;