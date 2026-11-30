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
            rol: 'cliente',
            fechaRegistro: new Date().toLocaleDateString('es-CL')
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

    // --- GESTIÓN DE ARRIENDOS / COMPRAS ---
    const registrarCompraUsuario = (items, total) => {
        if (!usuario) return null;
        const todas = JSON.parse(localStorage.getItem('cnv_compras')) || [];
        const nuevaOrden = {
            id: `BOL-${Date.now().toString().slice(-6)}`,
            correoSocio: usuario.correo,
            nombreSocio: usuario.nombre,
            velero: usuario.velero || 'No especificado',
            fechaEmision: new Date().toLocaleString('es-CL'),
            items,
            total,
            estado: 'Activa'
        };
        localStorage.setItem('cnv_compras', JSON.stringify([nuevaOrden, ...todas]));
        return nuevaOrden;
    };

    const obtenerCompras = () => {
        const todas = JSON.parse(localStorage.getItem('cnv_compras')) || [];
        if (usuario?.rol === 'admin') return todas;
        return todas.filter((c) => c.correoSocio === usuario?.correo);
    };

    // --- GESTIÓN DE DOCUMENTOS DE EMBARCACIÓN ---
    const subirDocumentoSocio = (tipoDoc, nombreArchivo) => {
        if (!usuario) return;
        const docs = JSON.parse(localStorage.getItem('cnv_documentos')) || [];
        const nuevoDoc = {
            id: `DOC-${Date.now().toString().slice(-6)}`,
            correoSocio: usuario.correo,
            nombreSocio: usuario.nombre,
            velero: usuario.velero || 'No especificado',
            tipo: tipoDoc,
            archivo: nombreArchivo,
            fechaSubida: new Date().toLocaleDateString('es-CL'),
            estado: 'Pendiente',
            observacion: ''
        };
        localStorage.setItem('cnv_documentos', JSON.stringify([nuevoDoc, ...docs]));
    };

    const obtenerDocumentos = () => {
        const docs = JSON.parse(localStorage.getItem('cnv_documentos')) || [];
        if (usuario?.rol === 'admin') return docs;
        return docs.filter((d) => d.correoSocio === usuario?.correo);
    };

    const actualizarEstadoDocumento = (docId, nuevoEstado, observacion = '') => {
        const docs = JSON.parse(localStorage.getItem('cnv_documentos')) || [];
        const actualizados = docs.map((d) =>
            d.id === docId ? { ...d, estado: nuevoEstado, observacion } : d
        );
        localStorage.setItem('cnv_documentos', JSON.stringify(actualizados));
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
                obtenerUsuariosRegistrados,
                registrarCompraUsuario,
                obtenerCompras,
                subirDocumentoSocio,
                obtenerDocumentos,
                actualizarEstadoDocumento
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}