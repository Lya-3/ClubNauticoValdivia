import { Navbar, Nav, Container, Badge } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Button from '../atoms/Button';

function Header() {
  const { usuario, cerrarSesion, esAdmin } = useAuth();
  const navigate = useNavigate();

  const manejarCerrarSesion = () => {
    cerrarSesion();
    navigate('/');
  };

  return (
    <Navbar bg="dark" variant="dark" expand="lg">
      <Container>
        <Navbar.Brand as={Link} to={esAdmin ? '/panel-admin' : '/'} className="text-nowrap">
          Club Nautico Valdivia
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="basic-navbar-nav" />

        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            {esAdmin ? (
              <>
                <Nav.Link as={Link} to="/panel-admin" className="text-nowrap">
                  Panel Admin
                </Nav.Link>
                <Nav.Link as={Link} to="/vista-marina" className="text-nowrap">
                  Vista Marina
                </Nav.Link>
              </>
            ) : (
              <>
                {usuario && (
                  <Nav.Link as={Link} to="/mi-perfil" className="text-nowrap">
                    Mi Perfil
                  </Nav.Link>
                )}
                <Nav.Link as={Link} to="/" className="text-nowrap">Inicio</Nav.Link>
                <Nav.Link as={Link} to="/muelle" className="text-nowrap">Muelle</Nav.Link>
                <Nav.Link as={Link} to="/almacenamiento" className="text-nowrap">Almacenes</Nav.Link>
                <Nav.Link as={Link} to="/servicios" className="text-nowrap">Servicios</Nav.Link>
                {usuario && (
                  <>
                    <Nav.Link as={Link} to="/arriendos" className="text-nowrap">Arriendos</Nav.Link>
                    <Nav.Link as={Link} to="/carrito" className="text-nowrap">Carrito</Nav.Link>
                  </>
                )}
              </>
            )}
          </Nav>

          <Nav className="ms-auto align-items-lg-center gap-2">
            {!usuario ? (
              <Button
                onClick={() => navigate('/inicio')}
                className="botonHeader btn-sm px-3 py-1 text-nowrap"
                style={{ width: 'auto', fontSize: '0.85rem', padding: '6px 14px' }}
              >
                Iniciar Sesión
              </Button>
            ) : (
              <>
                <span className="text-light small me-2 text-nowrap">
                  {usuario.nombre || usuario.correo}{' '}
                  <Badge bg={esAdmin ? 'warning' : 'info'} text="dark">
                    {esAdmin ? 'Admin' : 'Socio'}
                  </Badge>
                </span>
                <Button
                  onClick={manejarCerrarSesion}
                  className="botonHeader btn-sm px-3 py-1 text-nowrap"
                  style={{ width: 'auto', fontSize: '0.85rem', padding: '6px 14px' }}
                >
                  Cerrar Sesión
                </Button>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default Header;