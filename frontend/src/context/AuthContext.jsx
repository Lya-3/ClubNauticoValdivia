import { createContext, useContext, useState } from 'react';
import api from '/src/scripts/api.js';

const AuthContext = createContext();

const ADMIN_CREDENCIALES = {
    correo: 'admin@clubnautico.cl',
    contraseña: 'admin12345',
    nombre: 'Administrador Club',
    rol: 'admin'
};

const extraerListaHateoas = (data) => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (data._embedded) {
        const primeraClave = Object.keys(data._embedded)[0];
        return primeraClave ? data._embedded[primeraClave] : [];
    }
    return [];
};

export function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(() => {
        const guardado = localStorage.getItem('cnv_usuario');
        return guardado ? JSON.parse(guardado) : null;
    });

    const obtenerUsuariosLocales = () => {
        const lista = localStorage.getItem('cnv_usuarios_registrados');
        return lista ? JSON.parse(lista) : [];
    };

    const obtenerUsuariosRegistrados = async () => {
        const locales = obtenerUsuariosLocales();

        try {
            const { data } = await api.get('/api/v1/usuarios');
            const backendUsuarios = extraerListaHateoas(data).map((u) => ({
                ...u,
                correo: u.correo?.trim().toLowerCase() || '',
                rol: 'cliente'
            }));

            const correosBackend = new Set(backendUsuarios.map((u) => u.correo));
            const soloLocales = locales.filter((u) => !correosBackend.has(u.correo));

            return [...backendUsuarios, ...soloLocales];
        } catch (error) {
            console.error('Error al obtener usuarios desde el backend:', error);
            return locales;
        }
    };

    const registrarSocio = async (nuevoSocio) => {
        const correoNormalizado = nuevoSocio.correo.trim().toLowerCase();

        if (correoNormalizado === ADMIN_CREDENCIALES.correo) {
            return { ok: false, error: 'Este correo está reservado para administración.' };
        }

        const registrados = await obtenerUsuariosRegistrados();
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

        const locales = obtenerUsuariosLocales();
        localStorage.setItem(
            'cnv_usuarios_registrados',
            JSON.stringify([...locales, usuarioCreado])
        );

        return { ok: true };
    };

    const iniciarSesionValidada = async (correo, contraseña, esModoAdmin) => {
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

        const locales = obtenerUsuariosLocales();
        const socioLocal = locales.find(
            (u) => u.correo === correoNormalizado && u.contraseña === contraseña
        );

        if (socioLocal) {
            const { contraseña: _, ...datosSesion } = socioLocal;
            localStorage.setItem('cnv_usuario', JSON.stringify(datosSesion));
            setUsuario(datosSesion);
            return { ok: true };
        }

        try {
            const { data } = await api.get('/api/v1/usuarios');
            const backendUsuarios = extraerListaHateoas(data);
            const socioBackend = backendUsuarios.find(
                (u) => u.correo?.trim().toLowerCase() === correoNormalizado
            );

            if (socioBackend && contraseña) {
                const datosSesion = {
                    ...socioBackend,
                    correo: correoNormalizado,
                    rol: 'cliente'
                };
                localStorage.setItem('cnv_usuario', JSON.stringify(datosSesion));
                setUsuario(datosSesion);
                return { ok: true };
            }
        } catch (error) {
            console.error('Error al validar usuario contra el backend:', error);
        }

        return {
            ok: false,
            error: 'El usuario no existe o el correo/contraseña son incorrectos. Regístrate primero si aún no tienes cuenta.'
        };
    };

    const cerrarSesion = () => {
        localStorage.removeItem('cnv_usuario');
        setUsuario(null);
    };

    // --- GESTIÓN DE ARRIENDOS / COMPRAS (SIN CAMBIOS - LOCALSTORAGE) ---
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

    const obtenerMetaDocumentos = () => {
        return JSON.parse(localStorage.getItem('cnv_documentos_meta')) || {};
    };

    const guardarMetaDocumentos = (meta) => {
        localStorage.setItem('cnv_documentos_meta', JSON.stringify(meta));
    };

    const subirDocumentoSocio = async (tipoDoc, nombreArchivo) => {
        if (!usuario) return;

        const payload = {
            nombre: nombreArchivo,
            tipoArchivo: tipoDoc,
            fechaSubida: new Date().toISOString().split('T')[0],
            usuarioRut: usuario.rut || usuario.correo
        };

        let docId = `DOC-${Date.now().toString().slice(-6)}`;

        try {
            const { data } = await api.post('/api/v1/documentos', payload);
            if (data?.id) {
                docId = data.id;
            }
        } catch (error) {
            console.error('Error al subir documento al backend (se guarda localmente):', error);
        }

        const meta = obtenerMetaDocumentos();
        meta[docId] = {
            correoSocio: usuario.correo,
            nombreSocio: usuario.nombre,
            velero: usuario.velero || 'No especificado',
            estado: 'Pendiente',
            observacion: ''
        };
        guardarMetaDocumentos(meta);

        const docs = JSON.parse(localStorage.getItem('cnv_documentos')) || [];
        const nuevoDoc = {
            id: docId,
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

    const obtenerDocumentos = async () => {
        const meta = obtenerMetaDocumentos();

        try {
            const { data } = await api.get('/api/v1/documentos');
            const backendDocs = extraerListaHateoas(data).map((d) => {
                const extra = meta[d.id] || {};
                return {
                    id: d.id,
                    correoSocio: extra.correoSocio || d.usuarioRut,
                    nombreSocio: extra.nombreSocio || d.usuarioRut,
                    velero: extra.velero || 'No especificado',
                    tipo: d.tipoArchivo,
                    archivo: d.nombre,
                    fechaSubida: d.fechaSubida,
                    estado: extra.estado || 'Pendiente',
                    observacion: extra.observacion || ''
                };
            });

            if (usuario?.rol === 'admin') return backendDocs;
            return backendDocs.filter(
                (d) =>
                    d.correoSocio === usuario?.correo ||
                    (usuario?.rut && d.correoSocio === usuario.rut)
            );
        } catch (error) {
            console.error('Error al obtener documentos desde el backend:', error);
            const docs = JSON.parse(localStorage.getItem('cnv_documentos')) || [];
            if (usuario?.rol === 'admin') return docs;
            return docs.filter((d) => d.correoSocio === usuario?.correo);
        }
    };

    const actualizarEstadoDocumento = (docId, nuevoEstado, observacion = '') => {
        const meta = obtenerMetaDocumentos();
        meta[docId] = {
            ...(meta[docId] || {}),
            estado: nuevoEstado,
            observacion
        };
        guardarMetaDocumentos(meta);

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