import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Alert, Form } from 'react-bootstrap';
import { validarRegistro } from '../../scripts/Registro';
import { useAuth } from '../../context/AuthContext';
import Formulario from '../molecules/Formulario';
import Button from '../atoms/Button';
import Text from '../atoms/Text';
import '../../styles/organisms/RegistroOrganism.css';

const MODELOS_VELERO = [
  'Beneteau Oceanis 30.1 (9.5 m / 31 ft)',
  'Beneteau Oceanis 38.1 (11.5 m / 38 ft)',
  'Jeanneau Sun Odyssey 349 (10.3 m / 34 ft)',
  'Jeanneau Sun Odyssey 440 (13.0 m / 43 ft)',
  'Bavaria Cruiser 34 (10.0 m / 33 ft)',
  'Bavaria Cruiser 46 (14.2 m / 47 ft)',
  'Hanse 388 (11.4 m / 37 ft)',
  'J/24 Regata (7.3 m / 24 ft)',
  'Laser / ILCA 7 (4.2 m / 14 ft)',
  'Otro velero / Embarcación menor'
];

function RegistroOrganism() {
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [contraseña, setContraseña] = useState("");
  const [contraseñaRepetida, setContraseñaRepetida] = useState("");
  const [telefono, setTelefono] = useState("");
  const [direccion, setDireccion] = useState("");
  const [velero, setVelero] = useState("");
  const [mensajeError, setMensajeError] = useState("");
  const [cargando, setCargando] = useState(false);

  const navigate = useNavigate();
  const { registrarSocio } = useAuth();

  const guardarRegistro = async () => {
    setMensajeError("");
    const error = validarRegistro({
      nombre, correo, contraseña, contraseñaRepetida,
      telefono, direccion, velero
    });

    if (error) {
      setMensajeError(error);
      return;
    }

    setCargando(true);
    try {
      const resultado = await registrarSocio({
        nombre: nombre.trim(),
        correo: correo.trim(),
        contraseña,
        telefono: telefono.trim(),
        direccion: direccion.trim(),
        velero: velero.trim()
      });

      if (!resultado.ok) {
        setMensajeError(resultado.error);
        return;
      }

      navigate("/inicio");
    } catch (err) {
      setMensajeError("Ocurrió un error al intentar crear la cuenta. Intenta nuevamente.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <Container className="cuadroRegistro">
      <div className="registro-header">
        <span className="registro-badge">NUEVO SOCIO</span>
        <Text variant="h1">REGISTRO DE USUARIO</Text>
        <p className="registro-subtitulo">
          Completa tus datos y los de tu embarcación para unirte al club
        </p>
      </div>

      {mensajeError && (
        <Alert
          variant="danger"
          onClose={() => setMensajeError("")}
          dismissible
          className="text-start mb-4"
        >
          {mensajeError}
        </Alert>
      )}

      <Row className="g-3">
        <Col md={6}>
          <Formulario
            label="Nombre Completo:"
            type="text"
            placeholder="Ej: Juan Pérez"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
          />
        </Col>
        <Col md={6}>
          <Formulario
            label="Correo Electrónico:"
            type="email"
            placeholder="ejemplo@correo.cl"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
          />
        </Col>
      </Row>

      <Row className="g-3">
        <Col md={6}>
          <Formulario
            label="Contraseña:"
            type="password"
            placeholder="Mínimo 10 caracteres"
            value={contraseña}
            onChange={(e) => setContraseña(e.target.value)}
          />
        </Col>
        <Col md={6}>
          <Formulario
            label="Repetir Contraseña:"
            type="password"
            placeholder="Repite tu contraseña"
            value={contraseñaRepetida}
            onChange={(e) => setContraseñaRepetida(e.target.value)}
          />
        </Col>
      </Row>

      <Row className="g-3">
        <Col md={6}>
          <Formulario
            label="Teléfono (Opcional):"
            type="tel"
            placeholder="+56 9 1234 5678"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
          />
        </Col>
        <Col md={6}>
          <Formulario
            label="Dirección (Calle y Número):"
            type="text"
            placeholder="Ej: Av. Arturo Prat 123"
            value={direccion}
            onChange={(e) => setDireccion(e.target.value)}
          />
        </Col>
      </Row>

      <Row className="g-3">
        <Col>
          <Form.Group className="mb-3 text-start">
            <Form.Label className="fw-semibold">Modelo de Velero / Embarcación:</Form.Label>
            <Form.Select
              value={velero}
              onChange={(e) => setVelero(e.target.value)}
            >
              <option value="">Selecciona el modelo de tu embarcación...</option>
              {MODELOS_VELERO.map((modelo) => (
                <option key={modelo} value={modelo}>
                  {modelo}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        </Col>
      </Row>

      <div className="registro-acciones">
        <Button
          className="btn-registro-cancelar"
          onClick={() => navigate("/inicio")}
          disabled={cargando}
        >
          Cancelar
        </Button>

        <Button
          className="btn-registro-guardar"
          onClick={guardarRegistro}
          disabled={cargando}
        >
          {cargando ? "Creando..." : "Crear Cuenta"}
        </Button>
      </div>
    </Container>
  );
}

export default RegistroOrganism;