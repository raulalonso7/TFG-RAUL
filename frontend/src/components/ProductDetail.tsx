import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import '../assets/styles/ProductDetail.css';
import { API_BASE_URL } from '../config/api';

interface Product {
    id: number;
    titulo: string;
    descripcion: string;
    precio: number;
    categoria: string;
    categoria_extra: string;
    imagen: string;
    tipo_venta: 'directa' | 'subasta';
    fecha_publicacion: string;
    estado: 'disponible' | 'vendido';
    usuario_id: number;
    fecha_fin?: string | null;
}

const ProductDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [bidAmount, setBidAmount] = useState<number>(0);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                setLoading(true);
                const response = await fetch(`${API_BASE_URL}/products/${id}`);
                if (!response.ok) {
                    throw new Error('Error al cargar el producto');
                }
                const data = await response.json();
                setProduct(data);
                setBidAmount(data.precio);
                setError(null);
            } catch (err) {
                setError('Error al cargar el producto');
                console.error('Error:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    const handleBuyNow = async () => {
        if (!user) {
            navigate('/login');
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/purchases`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    producto_id: product?.id,
                    usuario_id: user.id,
                    precio: product?.precio,
                    tipo_venta: 'directa'
                }),
            });

            if (!response.ok) {
                throw new Error('Error al realizar la compra');
            }

            alert('¡Compra realizada con éxito!');
            navigate('/mis-compras');
        } catch (err) {
            console.error('Error:', err);
            alert('Error al realizar la compra');
        }
    };

    const handleBid = async () => {
        if (!user) {
            navigate('/login');
            return;
        }

        if (!product || bidAmount <= product.precio) {
            alert('La puja debe ser mayor que el precio actual');
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/bids`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    producto_id: product?.id,
                    usuario_id: user.id,
                    cantidad: bidAmount
                }),
            });

            if (!response.ok) {
                throw new Error('Error al realizar la puja');
            }

            alert('¡Puja realizada con éxito!');
            window.location.reload();
        } catch (err) {
            console.error('Error:', err);
            alert('Error al realizar la puja');
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
                <p>Cargando producto...</p>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="error-container">
                <p>{error || 'Producto no encontrado'}</p>
                <button onClick={() => navigate(-1)}>Volver</button>
            </div>
        );
    }

    return (
        <div className="product-detail-container">
            <div className="product-detail-content">
                <div className="product-image-section">
                    <img 
                        src={product.imagen} 
                        alt={product.titulo}
                        className="product-detail-image"
                        onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = '/placeholder-image.png';
                        }}
                    />
                </div>
                <div className="product-info-section">
                    <h1 className="product-title">{product.titulo}</h1>
                    <p className="product-description">{product.descripcion}</p>
                    
                    <div className="product-meta">
                        <p className="product-category">
                            Categoría: {product.categoria.charAt(0).toUpperCase() + product.categoria.slice(1)}
                        </p>
                        <p className="product-date">
                            Publicado: {new Date(product.fecha_publicacion).toLocaleDateString()}
                        </p>
                    </div>

                    <div className="product-price-section">
                        <p className="product-price">
                            {product.tipo_venta === 'subasta' ? 'Puja actual:' : 'Precio:'} 
                            <span className="price-value">{product.precio}€</span>
                        </p>
                        
                        {product.tipo_venta === 'subasta' && (
                            <div className="bid-section">
                                <input
                                    type="number"
                                    value={bidAmount}
                                    onChange={(e) => setBidAmount(Number(e.target.value))}
                                    min={product.precio + 1}
                                    step="0.01"
                                    className="bid-input"
                                />
                                <button onClick={handleBid} className="bid-button">
                                    Pujar
                                </button>
                            </div>
                        )}

                        {product.tipo_venta === 'directa' && product.estado === 'disponible' && (
                            <button onClick={handleBuyNow} className="buy-button">
                                Comprar ahora
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetail; 