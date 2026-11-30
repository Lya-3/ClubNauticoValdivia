import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Table, Badge, Button as BsButton } from "react-bootstrap";
import { useAuth } from "../context/AuthContext";
import ListaCompras from "../components/organisms/ListaCompras";
import "../styles/Carrito.css";

function Carrito() {
    const [listaCompras, setListaCompras] = useState([]);
    const [itemsCrudos, setItemsCrudos] = useState([]);
    const [totalGeneral, setTotalGeneral] = useState(0);
    const [boletaGenerada, setBoletaGenerada] = useState(null);

    const { usuario, registrarCompraUsuario } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const cartData = JSON.parse(localStorage.getItem('carrito')) || [];
        setItemsCrudos(cartData);

        const calcTotal = cartData.reduce((acc, item) => acc + item.total, 0);
        setTotalGeneral(calcTotal);

        const formattedCart = cartData.map(item => ({
            ...item,
            total: `$${item.total.toLocaleString('es-CL')}`
        }));

        setListaCompras(formattedCart);
    }, []);

    const handleVaciarCarrito = () => {
        localStorage.removeItem('carrito');
        setListaCompras([]);
        setItemsCrudos([]);
        setTotalGeneral(0);
    };

    const handleConfirmarCompra = () => {
        if (itemsCrudos.length === 0) return;
        const boleta = registrarCompraUsuario(itemsCrudos, totalGeneral);
        handleVaciarCarrito();
        setBoletaGenerada(boleta);
    };

    if (boletaGenerada) {
        const neto = Math.round(boletaGenerada.total / 1.19);
        const iva = boletaGenerada.total - neto;

        return (
            <div className="compras py-5" style={{ display: 'flex', justifyContent: 'center' }}>
                <Card className="shadow-lg border-0" style={{ width: '100%', maxWidth: '680px' }}>
                    <Card.Header className="bg-dark text-white d-flex justify-content-between align-items-center py-3">
                        <div>
                            <h4 className="mb-0">BOLETA ELECTRÓNICA</h4>
                            <small className="text-info">Club Náutico Valdivia</small>
                        </div>
                        <Badge bg="success" className="fs-6">PAGADO</Badge>
                    </Card.Header>
                    <Card.Body className="p-4">
                        <div className="d-flex justify-content-between border-bottom pb-3 mb-3">
                            <div>
                                <p className="mb-1"><strong>N° Boleta:</strong> {boletaGenerada.id}</p>
                                <p className="mb-1"><strong>Socio:</strong> {boletaGenerada.nombreSocio}</p>
                                <p className="mb-0"><strong>Correo:</strong> {boletaGenerada.correoSocio}</p>
                            </div>
                            <div className="text-end">
                                <p className="mb-1"><strong>Fecha Emisión:</strong></p>
                                <p className="mb-1">{boletaGenerada.fechaEmision}</p>
                                <p className="mb-0"><strong>Embarcación:</strong> {boletaGenerada.velero}</p>
                            </div>
                        </div>

                        <Table striped bordered hover size="sm" className="mb-3">
                            <thead className="table-dark">
                                <tr>
                                    <th>Servicio / Espacio</th>
                                    <th>Detalle</th>
                                    <th>Duración</th>
                                    <th className="text-end">Subtotal</th>
                                </tr>
                            </thead>
                            <tbody>
                                {boletaGenerada.items.map((item, idx) => (
                                    <tr key={idx}>
                                        <td>{item.title}</td>
                                        <td>{item.details}</td>
                                        <td>{item.quantity} {item.amount}</td>
                                        <td className="text-end">${item.total.toLocaleString('es-CL')}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>

                        <div className="text-end border-top pt-3">
                            <p className="mb-1 text-muted">Monto Neto: ${neto.toLocaleString('es-CL')}</p>
                            <p className="mb-1 text-muted">IVA (19%): ${iva.toLocaleString('es-CL')}</p>
                            <h4 className="fw-bold text-primary">Total Pagado: ${boletaGenerada.total.toLocaleString('es-CL')}</h4>
                        </div>

                        <div className="d-flex justify-content-between mt-4 pt-2">
                            <BsButton variant="outline-secondary" onClick={() => navigate('/arriendos')}>
                                Seguir Arrendando
                            </BsButton>
                            <BsButton variant="primary" onClick={() => navigate('/mi-perfil')}>
                                Ver en Mi Perfil
                            </BsButton>
                        </div>
                    </Card.Body>
                </Card>
            </div>
        );
    }

    return (
        <div className="compras" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {listaCompras.length > 0 ? (
                <div style={{ width: '100%', maxWidth: '800px' }}>
                    <ListaCompras lista_compras={listaCompras} />
                    <div className="debajo_carrito d-flex flex-wrap justify-content-between align-items-center gap-3">
                        <h2 style={{ margin: 0 }}>Total Final: ${totalGeneral.toLocaleString('es-CL')}</h2>
                        <div className="d-flex align-items-center gap-2">
                            <button
                                className="vaciar_carrito"
                                onClick={handleVaciarCarrito}
                            >
                                Vaciar Carrito
                            </button>
                            <button
                                className="vaciar_carrito"
                                style={{ backgroundColor: '#198754', borderColor: '#198754', color: '#ffffff' }}
                                onClick={handleConfirmarCompra}
                            >
                                Confirmar y Pagar
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="debajo_carrito_vacio">
                    <h2>El carrito está vacío.</h2>
                    <p>Agregue algunos arriendos para verlos aquí.</p>
                    <button onClick={() => navigate('/arriendos')}>Volver a Arriendos</button>
                </div>
            )}
        </div>
    );
}

export default Carrito;