import { useState, useEffect } from "react";
import api from "/src/scripts/api.js";
import EspacioContainer from "../components/organisms/EspacioContainer.jsx";
import "/src/styles/VistaMarina.css";

// Adjust these IDs if your database uses different tipoEspacioId values
const TIPO_MUELLE_ID = 1;
const TIPO_ALMACEN_ID = 2;

const STORAGE_ADDED_KEY = "vista_marina_added_espacios";
const STORAGE_REMOVED_KEY = "vista_marina_removed_espacios";

// Helper to safely extract the list from Spring HATEOAS CollectionModel
const extractHateoasList = (data) => {
    if (Array.isArray(data)) return data;
    if (data?._embedded) {
        const firstKey = Object.keys(data._embedded)[0];
        return data._embedded[firstKey] || [];
    }
    return [];
};

// Maps backend EspacioDTO to the format EspacioContainer expects
const mapDtoToUi = (dto) => ({
    id: dto.id,
    espacio_id: dto.nombre,
    cliente: dto.usuarioRut || "N/A",
    embarcacion: "-", // Not present in EspacioDTO
    precioDiario: dto.precioDiario,
    precioSemanal: dto.precioSemanal,
    precioMensual: dto.precioMensual,
    disponible: dto.disponible,
    tipoEspacioId: dto.tipoEspacioId,
});

function VistaMarina() {
    const [muelles, setMuelles] = useState([]);
    const [almacenes, setAlmacenes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [actionType, setActionType] = useState("add");
    const [spaceType, setSpaceType] = useState("muelle");
    const [espacioId, setEspacioId] = useState("");
    const [size, setSize] = useState("");
    const [costDay, setCostDay] = useState("");
    const [costWeek, setCostWeek] = useState("");
    const [costMonth, setCostMonth] = useState("");

    const getLocalAdded = () => {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_ADDED_KEY)) || [];
        } catch {
            return [];
        }
    };

    const getLocalRemoved = () => {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_REMOVED_KEY)) || [];
        } catch {
            return [];
        }
    };

    useEffect(() => {
        const fetchEspacios = async () => {
            try {
                setLoading(true);
                const response = await api.get("/api/v1/espacios");
                const apiList = extractHateoasList(response.data).map(mapDtoToUi);

                const localAdded = getLocalAdded();
                const localRemoved = getLocalRemoved();

                // Merge API data + locally added spaces, then filter out locally removed ones
                const combined = [...apiList, ...localAdded].filter(
                    (item) => !localRemoved.includes(item.espacio_id)
                );

                setMuelles(combined.filter((e) => e.tipoEspacioId === TIPO_MUELLE_ID));
                setAlmacenes(combined.filter((e) => e.tipoEspacioId === TIPO_ALMACEN_ID));
            } catch (err) {
                console.error("Error fetching espacios:", err);
                setError("No se pudieron cargar los espacios desde el servidor.");
            } finally {
                setLoading(false);
            }
        };

        fetchEspacios();
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        const trimmedId = espacioId.trim();
        if (!trimmedId) return;

        const tipoId = spaceType === "muelle" ? TIPO_MUELLE_ID : TIPO_ALMACEN_ID;

        if (actionType === "add") {
            const newSpace = {
                espacio_id: trimmedId,
                cliente: "N/A",
                embarcacion: "-",
                size,
                precioDiario: costDay ? Number(costDay) : null,
                precioSemanal: costWeek ? Number(costWeek) : null,
                precioMensual: costMonth ? Number(costMonth) : null,
                disponible: true,
                tipoEspacioId: tipoId,
            };

            // Save to localStorage (no POST endpoint in EspacioController)
            const localAdded = getLocalAdded();
            localStorage.setItem(STORAGE_ADDED_KEY, JSON.stringify([...localAdded, newSpace]));

            // If it was previously removed locally, un-remove it
            const localRemoved = getLocalRemoved().filter((id) => id !== trimmedId);
            localStorage.setItem(STORAGE_REMOVED_KEY, JSON.stringify(localRemoved));

            if (spaceType === "muelle") {
                setMuelles((prev) => [...prev, newSpace]);
            } else {
                setAlmacenes((prev) => [...prev, newSpace]);
            }
        } else if (actionType === "remove") {
            // Track removal in localStorage (no DELETE endpoint in EspacioController)
            const localAdded = getLocalAdded().filter((item) => item.espacio_id !== trimmedId);
            localStorage.setItem(STORAGE_ADDED_KEY, JSON.stringify(localAdded));

            const localRemoved = getLocalRemoved();
            if (!localRemoved.includes(trimmedId)) {
                localStorage.setItem(STORAGE_REMOVED_KEY, JSON.stringify([...localRemoved, trimmedId]));
            }

            if (spaceType === "muelle") {
                setMuelles((prev) => prev.filter((m) => m.espacio_id !== trimmedId));
            } else {
                setAlmacenes((prev) => prev.filter((a) => a.espacio_id !== trimmedId));
            }
        }

        setIsModalOpen(false);
        setEspacioId("");
        setSize("");
        setCostDay("");
        setCostWeek("");
        setCostMonth("");
    };

    if (loading) {
        return <div className="vista-marina-wrapper"><p>Cargando espacios...</p></div>;
    }

    if (error) {
        return <div className="vista-marina-wrapper"><p>{error}</p></div>;
    }

    return (
        <div className="vista-marina-wrapper">
            <h2 className="espacio_titulo">Muelles</h2>
            <EspacioContainer espacios={muelles} />

            <h2 className="espacio_titulo">Almacenes</h2>
            <EspacioContainer espacios={almacenes} />

            {isModalOpen && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>{actionType === "add" ? "Registrar" : "Eliminar"} Espacio</h3>

                        <form onSubmit={handleSubmit} className="modal-form">
                            <select value={actionType} onChange={(e) => setActionType(e.target.value)}>
                                <option value="add">Registrar Nuevo</option>
                                <option value="remove">Eliminar Existente</option>
                            </select>

                            <select value={spaceType} onChange={(e) => setSpaceType(e.target.value)}>
                                <option value="muelle">Muelle</option>
                                <option value="almacen">Almacen</option>
                            </select>

                            <input
                                type="text"
                                placeholder="ID del Espacio (ej. A10)"
                                value={espacioId}
                                onChange={(e) => setEspacioId(e.target.value)}
                                required
                            />

                            {actionType === "add" && (
                                <>
                                    <input
                                        type="text"
                                        placeholder="Tamaño (ej. 8 M | 26 FT)"
                                        value={size}
                                        onChange={(e) => setSize(e.target.value)}
                                        required
                                    />

                                    {spaceType === "muelle" && (
                                        <>
                                            <input
                                                type="number"
                                                placeholder="Costo por Día"
                                                value={costDay}
                                                onChange={(e) => setCostDay(e.target.value)}
                                            />
                                            <input
                                                type="number"
                                                placeholder="Costo por Semana"
                                                value={costWeek}
                                                onChange={(e) => setCostWeek(e.target.value)}
                                            />
                                        </>
                                    )}
                                    <input
                                        type="number"
                                        placeholder="Costo por Mes"
                                        value={costMonth}
                                        onChange={(e) => setCostMonth(e.target.value)}
                                        required={actionType === "add"}
                                    />
                                </>
                            )}

                            <div className="modal-actions">
                                <button type="submit">Confirmar</button>
                                <button type="button" onClick={() => setIsModalOpen(false)}>
                                    Cancelar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="espacio_boton">
                <button onClick={() => setIsModalOpen(true)}>
                    Gestionar Espacios (Añadir/Eliminar)
                </button>
            </div>
        </div>
    );
}

export default VistaMarina;