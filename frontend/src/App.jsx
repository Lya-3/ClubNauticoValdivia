import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

import Header from "./components/organisms/Header.jsx";
import Footer from "./components/organisms/Footer.jsx";
import Home from './pages/Home.jsx';
import Inicio from './pages/Inicio.jsx';
import InicioAdmin from './pages/InicioAdmin.jsx';
import Registro from './pages/Registro.jsx';
import Muelle from './pages/Muelle.jsx';
import Almacenamiento from './pages/Almacenamiento.jsx';
import Servicios from './pages/Servicios.jsx';
import Arriendos from './pages/Arriendos.jsx';
import Carrito from './pages/Carrito.jsx';
import VistaMuelles from './pages/VistaMarina.jsx';
import MiPerfil from './pages/MiPerfil.jsx';
import PanelAdmin from './pages/PanelAdmin.jsx';

function App() {
  return (
    <AuthProvider>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/inicio" element={<Inicio />} />
        <Route path="/inicio-admin" element={<InicioAdmin />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/muelle" element={<Muelle />} />
        <Route path="/almacenamiento" element={<Almacenamiento />} />
        <Route path="/servicios" element={<Servicios />} />

        <Route
          path="/mi-perfil"
          element={
            <ProtectedRoute>
              <MiPerfil />
            </ProtectedRoute>
          }
        />
        <Route
          path="/panel-admin"
          element={
            <ProtectedRoute rolRequerido="admin">
              <PanelAdmin />
            </ProtectedRoute>
          }
        />
        <Route
          path="/arriendos"
          element={
            <ProtectedRoute>
              <Arriendos />
            </ProtectedRoute>
          }
        />
        <Route
          path="/carrito"
          element={
            <ProtectedRoute>
              <Carrito />
            </ProtectedRoute>
          }
        />
        <Route
          path="/vista-marina"
          element={
            <ProtectedRoute rolRequerido="admin">
              <VistaMuelles />
            </ProtectedRoute>
          }
        />
      </Routes>
      <Footer />
    </AuthProvider>
  );
}

export default App;