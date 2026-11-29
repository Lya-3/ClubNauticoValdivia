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
        <Navbar.Brand as={Link} to="/">
          Club Nautico Valdivia
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="basic-navbar-nav" />

        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/">Inicio</Nav.Link>
            <Nav.Link as={Link} to="/muelle">Muelle</Nav.Link>
            <Nav.Link as={Link} to="/almacenamiento">Almacenes</Nav.Link>
            <Nav.Link as={Link} to="/servicios">Servicios</Nav.Link>

            {usuario && (
              <>
                {esAdmin && (
                  <Nav.Link as={Link} to="/vista-marina">Vista Marina</Nav.Link>
                )}
                <Nav.Link as={Link} to="/arriendos">Arriendos</Nav.Link>
                {!esAdmin && (
                  <Nav.Link as={Link} to="/carrito">Carrito</Nav.Link>
                )}
              </>
            )}
          </Nav>

          <Nav className="ms-auto align-items-lg-center gap-2">
            {!usuario ? (
              <Button onClick={() => navigate('/inicio')} className="botonHeader">
                Iniciar Sesión
              </Button>
            ) : (
              <>
                <span className="text-light small me-2">
                  {usuario.nombre || usuario.correo}{' '}
                  <Badge bg={esAdmin ? 'warning' : 'info'} text="dark">
                    {esAdmin ? 'Admin' : 'Socio'}
                  </Badge>
                </span>
                <Button onClick={manejarCerrarSesion} className="botonHeader">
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