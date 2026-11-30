import { useState, useEffect } from 'react';
import { Alert } from 'react-bootstrap';
import Text from '../atoms/Text';
import Tarjeta from '../atoms/Tarjeta';

const PRECIOS_SERVICIOS = {
    estacionamiento: 5500,
    pistola_agua: 2500
};

function ArriendoServicio({ itemId, img, title, cost_text, amount_type, children }) {
    const hoy = new Date().toISOString().split('T')[0];

    const [cantidad, setCantidad] = useState("");
    const [fechaInicio, setFechaInicio] = useState(hoy);
    const [costoTotal, setCostoTotal] = useState(0);
    const [aviso, setAviso] = useState(null);

    useEffect(() => {
        const unitPrice = PRECIOS_SERVICIOS[itemId] || 0;
        const timeValue = Number(cantidad) || 0;
        setCostoTotal(unitPrice * timeValue);
    }, [cantidad, itemId]);

    const handleAddToCart = () => {
        setAviso(null);

        if (!fechaInicio || fechaInicio < hoy) {
            setAviso({ tipo: 'danger', texto: 'Selecciona una fecha de reserva válida (hoy o posterior).' });
            return;
        }

        if (cantidad === "" || Number(cantidad) <= 0) {
            setAviso({ tipo: 'danger', texto: 'Introduzca una cantidad válida mayor a 0.' });
            return;
        }

        const currentCart = JSON.parse(localStorage.getItem('carrito')) || [];
        const alreadyExists = currentCart.some(item => item.title === title);
        if (alreadyExists) {
            setAviso({ tipo: 'warning', texto: `El servicio "${title}" ya está en su carrito.` });
            return;
        }

        const newItem = {
            title,
            details: `Fecha: ${fechaInicio}`,
            fechaInicio,
            amount: amount_type,
            quantity: cantidad.toString(),
            total: costoTotal
        };

        localStorage.setItem('carrito', JSON.stringify([...currentCart, newItem]));
        setAviso({ tipo: 'success', texto: `"${title}" añadido al carrito.` });
    };

    return (
        <div className="arriendos">
            <h3>{title}</h3>
            <Tarjeta img={img} alt={title} classImg='servicio_imagen'>{children}</Tarjeta>

            {aviso && (
                <Alert variant={aviso.tipo} className="py-2 px-3 my-2 small" dismissible onClose={() => setAviso(null)}>
                    {aviso.texto}
                </Alert>
            )}

            <div className="datos_arriendo">
                <p>Fecha reserva: </p>
                <input
                    type="date"
                    min={hoy}
                    value={fechaInicio}
                    onChange={(e) => setFechaInicio(e.target.value)}
                />
            </div>

            <p>{cost_text}</p>
            <input
                type="number"
                min="1"
                placeholder="0"
                value={cantidad}
                onChange={(e) => setCantidad(e.target.value)}
            />

            <div className="datos_arriendo">
                <p>Costo: </p>
                <p>${costoTotal.toLocaleString('es-CL')}</p>
            </div>

            <button className="agregar_arriendo" onClick={handleAddToCart}>Agregar</button>
        </div>
    );
}

export default ArriendoServicio;