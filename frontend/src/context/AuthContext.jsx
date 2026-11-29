import { createContext, useContext, useState } from 'react';

const AuthContext = createContext();


const ADMIN_CREDENCIALES = {
    correo: 'admin@clubnautico.cl',
    contraseña: 'admin12345',
    nombre: 'Administrador Club',
    rol: 'admin'
};

export function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(() => {
        const guardado = localStorage.getItem('cnv_usuario');
        return guardado ? JSON.parse(guardado) : null;
    });

    const obtenerUsuariosRegistrados = () => {
        const lista = localStorage.getItem('cnv_usuarios_registrados');
        return lista ? JSON.parse(lista) : [];
    };

    
    const registrarSocio = (nuevoSocio) => {
        const correoNormalizado = nuevoSocio.correo.trim().toLowerCase();

        if (correoNormalizado === ADMIN_CREDENCIALES.correo) {
            return { ok: false, error: 'Este correo está reservado para administración.' };
        }

        const registrados = obtenerUsuariosRegistrados();
        const yaExiste = registrados.some((u) => u.correo === correoNormalizado);

        if (yaExiste) {
            return { ok: false, error: 'Ya existe una cuenta registrada con este correo electrónico.' };
        }

        const usuarioCreado = {
            ...nuevoSocio,
            correo: correoNormalizado,
            rol: 'cliente'
        };

        localStorage.setItem(
            'cnv_usuarios_registrados',
            JSON.stringify([...registrados, usuarioCreado])
        );

        return { ok: true };
    };


    const iniciarSesionValidada = (correo, contraseña, esModoAdmin) => {
        const correoNormalizado = correo.trim().toLowerCase();

        if (esModoAdmin) {
            if (
                correoNormalizado !== ADMIN_CREDENCIALES.correo ||
                contraseña !== ADMIN_CREDENCIALES.contraseña
            ) {
                return {
                    ok: false,
                    error: 'Credenciales de administrador inválidas o usuario sin permisos.'
                };
            }

            const sesionAdmin = {
                correo: ADMIN_CREDENCIALES.correo,
                nombre: ADMIN_CREDENCIALES.nombre,
                rol: 'admin'
            };
            localStorage.setItem('cnv_usuario', JSON.stringify(sesionAdmin));
            setUsuario(sesionAdmin);
            return { ok: true };
        }

        // Modo Socio / Cliente
        const registrados = obtenerUsuariosRegistrados();
        const socioEncontrado = registrados.find(
            (u) => u.correo === correoNormalizado && u.contraseña === contraseña
        );

        if (!socioEncontrado) {
            return {
                ok: false,
                error: 'El usuario no existe o el correo/contraseña son incorrectos. Regístrate primero si aún no tienes cuenta.'
            };
        }


        const { contraseña: _, ...datosSesion } = socioEncontrado;
        localStorage.setItem('cnv_usuario', JSON.stringify(datosSesion));
        setUsuario(datosSesion);
        return { ok: true };
    };

    const cerrarSesion = () => {
        localStorage.removeItem('cnv_usuario');
        setUsuario(null);
    };

    const esAdmin = usuario?.rol === 'admin';
    const esCliente = usuario?.rol === 'cliente';

    return (
        <AuthContext.Provider
            value={{
                usuario,
                registrarSocio,
                iniciarSesionValidada,
                cerrarSesion,
                esAdmin,
                esCliente,
                obtenerUsuariosRegistrados
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}