import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import '../assets/styles/ProductDetail.css';
import PaymentModal from '../components/PaymentModal';
import { API_BASE_URL } from '../config/api';

interface PayPalPaymentDetails {
    id: string;
    status: string;
    purchase_units: Array<{
        amount: {
            currency_code: string;
            value: string;
        };
    }>;
}

interface Producto {
    id: number;
    titulo: string;
    descripcion: string;
    precio: number;
    categoria: string;
    usuario_id: number;
    tipo_venta: 'directa' | 'subasta';
    imagen: string;
    fecha_fin?: string;
}

const ProductDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [producto, setProducto] = useState<Producto | null>(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [tiempoRestante, setTiempoRestante] = useState<string>('');
    const [modalPagoAbierto, setModalPagoAbierto] = useState(false);
    const [cantidadPuja, setCantidadPuja] = useState<number>(0);

    useEffect(() => {
        const traerProducto = async () => {
            try {
                setCargando(true);
                const response = await fetch(`${API_BASE_URL}/products/${id}`);
                
                if (response.status === 410) {
                    const errorData = await response.json();
                    setError(errorData.error);
                    return;
                }

                if (!response.ok) {
                    alert('Error al cargar el producto');
                    return;
                }

                const datosProducto = await response.json();
                setProducto(datosProducto);
            } catch {
                alert('Error cargando producto');
            } finally {
                setCargando(false);
            }
        };

        traerProducto();
    }, [id]);

    useEffect(() => {
        if (producto?.tipo_venta === 'subasta' && producto.fecha_fin) {
            const timer = setInterval(() => {
                const ahora = new Date().getTime();
                const fechaFin = new Date(producto.fecha_fin!).getTime();
                const tiempoQueFalta = fechaFin - ahora;

                if (tiempoQueFalta <= 0) {
                    setTiempoRestante('Subasta finalizada');
                    clearInterval(timer);
                    return;
                }

                const dias = Math.floor(tiempoQueFalta / (1000 * 60 * 60 * 24));
                const horas = Math.floor((tiempoQueFalta % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const minutos = Math.floor((tiempoQueFalta % (1000 * 60 * 60)) / (1000 * 60));
                const segundos = Math.floor((tiempoQueFalta % (1000 * 60)) / 1000);

                const textoTiempo = `${dias}d ${horas}h ${minutos}m ${segundos}s`;
                setTiempoRestante(textoTiempo);
            }, 1000);

            return () => clearInterval(timer);
        }
    }, [producto]);

    const subastaTerminada = () => {
        if (producto?.tipo_venta === 'subasta' && producto.fecha_fin) {
            const ahora = new Date().getTime();
            const fechaFin = new Date(producto.fecha_fin).getTime();
            return fechaFin <= ahora;
        }
        return false;
    };

    const procesarPagoOK = async (details: PayPalPaymentDetails) => {
        const token = localStorage.getItem('token');
        if (!token) {
            alert('Por favor, inicia sesión para realizar la compra');
            navigate('/login');
            return;
        }

        try {
            const endpoint = producto?.tipo_venta === 'subasta' ? 'bid' : 'buy';
            const body = producto?.tipo_venta === 'subasta' 
                ? { amount: cantidadPuja, paymentDetails: details }
                : { paymentDetails: details };

            const response = await fetch(`${API_BASE_URL}/products/${id}/${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(body)
            });

            if (!response.ok) {
                if (response.status === 401) {
                    localStorage.removeItem('token');
                    alert('Sesión expirada. Por favor, inicia sesión nuevamente.');
                    navigate('/login');
                    return;
                }
                const error = await response.json();
                alert(error.message || `Error al procesar la ${producto?.tipo_venta === 'subasta' ? 'puja' : 'compra'}`);
                return;
            }

            alert(`¡${producto?.tipo_venta === 'subasta' ? 'Puja' : 'Compra'} realizada con éxito!`);
            
            setModalPagoAbierto(false);
            
            navigate('/');
        } catch {
            alert(`Error al procesar la ${producto?.tipo_venta === 'subasta' ? 'puja' : 'compra'}`);
        }
    };

    const gestionarCompra = () => {
        const token = localStorage.getItem('token');
        if (!token) {
            alert('Por favor, inicia sesión para comprar');
            navigate('/login');
            return;
        }
        setModalPagoAbierto(true);
    };

    const gestionarPuja = () => {
        const token = localStorage.getItem('token');
        if (!token) {
            alert('Por favor, inicia sesión para pujar');
            navigate('/login');
            return;
        }

        if (subastaTerminada()) {
            alert('La subasta ha finalizado. No se pueden hacer más pujas.');
            return;
        }

        const puja = prompt('Introduce tu puja:');
        if (!puja) return;

        const cantidad = parseFloat(puja);
        if (isNaN(cantidad) || cantidad <= 0) {
            alert('Por favor, introduce una cantidad válida');
            return;
        }

        setCantidadPuja(cantidad);
        setModalPagoAbierto(true);
    };

    if (cargando) {
        return (
            <div className="contenedor-detalle-producto">
                <div className="cargando-detalle-producto">Cargando...</div>
            </div>
        );
    }

    if (error || !producto) {
        return (
            <div className="contenedor-detalle-producto">
                <div>
                    {error || 'Producto no encontrado'}
                </div>
                <button onClick={() => navigate('/')} className="boton-volver">
                    Volver al inicio
                </button>
            </div>
        );
    }

    return (
        <div className="contenedor-detalle-producto">
            <div className="detalle-producto">
                <div className="imagen-producto">
                    {producto.imagen ? (
                        <img 
                            src={producto.imagen} 
                            alt={producto.titulo}
                            onError={(e) => {
                                e.currentTarget.src = '/placeholder-image.png';
                            }}
                        />
                    ) : (
                        <img src="/placeholder-image.png" alt="Imagen no disponible" />
                    )}
                </div>
                <div className="info-producto">
                    <h1>{producto.titulo}</h1>
                    <h4>#{producto.id}</h4>
                    <p className={`precio-detalle-producto ${producto.tipo_venta}`}>
                        {producto.precio}€
                    </p>
                    {producto.tipo_venta === 'subasta' && (
                        <div className={`temporizador-subasta ${subastaTerminada() ? 'subasta-finalizada' : ''}`}>
                            <p className="texto-tipo-producto subasta">Tiempo restante: {tiempoRestante}</p>
                        </div>
                    )}
                    <p className="descripcion">{producto.descripcion}</p>
                    <div className="meta-producto">
                        <span className="categoria">Categoría: {producto.categoria}</span>
                    </div>
                    <div className="botones-accion">
                        {producto.tipo_venta === 'directa' ? (
                            <button 
                                className="boton-comprar" 
                                onClick={gestionarCompra}
                            >
                                Comprar Ahora
                            </button>
                        ) : (
                            <button 
                                className={`boton-subasta ${subastaTerminada() ? 'subasta-terminada' : ''}`}
                                onClick={gestionarPuja}
                                disabled={subastaTerminada()}
                            >
                                {subastaTerminada() ? 'Subasta Finalizada' : 'Pujar Ahora'}
                            </button>
                        )}
                        <button className="boton-volver" onClick={() => navigate(-1)}>
                            Volver
                        </button>
                    </div>
                    <div className={`tipo-producto tipo-${producto.tipo_venta}`}>
                        <p className={`texto-tipo-producto ${producto.tipo_venta === 'subasta' ? 'subasta' : 'directa'}`}>
                            Tipo: {producto.tipo_venta === 'subasta' ? 'SUBASTA' : 'DIRECTA'}
                        </p>
                    </div>
                </div>
            </div>

            <PaymentModal
                isOpen={modalPagoAbierto}
                onClose={() => setModalPagoAbierto(false)}
                amount={cantidadPuja || producto.precio}
                productTitle={producto.titulo}
                onPaymentSuccess={procesarPagoOK}
            />
        </div>
    );
};

export default ProductDetail; 