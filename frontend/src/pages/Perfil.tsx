import React, { useState, useEffect } from 'react';
import { deleteProduct } from '../services/api';
import '../assets/styles/Perfil.css';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config/api';

interface Product {
    id: number;
    titulo: string;
    descripcion: string;
    precio: number;
    usuario_id: number;
    tipo_venta: string;
    estado: string;
    imagen: string;
    // Para productos donde puja
    subasta_fecha_fin?: string;
    subasta_precio_actual?: number;
    mi_puja_maxima?: number;
    total_pujas_usuario?: number;
}

const Perfil: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [products, setProducts] = useState<Product[]>([]);
    const [biddingProducts, setBiddingProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [biddingLoading, setBiddingLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [deleteLoading, setDeleteLoading] = useState<number | null>(null);

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }

        // Cargar productos del usuario
        const loadUserProducts = async () => {
            try {
                setLoading(true);
                setError(null);
                const response = await fetch(`${API_BASE_URL}/products/user/${user.id}`);
                if (!response.ok) {
                    throw new Error('Error al cargar los productos');
                }
                const data = await response.json();
                setProducts(data);
            } catch (err) {
                const errorMessage = err instanceof Error ? err.message : 'Error al cargar los productos';
                setError(errorMessage);
                console.error('Error al cargar productos:', err);
            } finally {
                setLoading(false);
            }
        };

        // Cargar productos donde está pujando
        const loadBiddingProducts = async () => {
            try {
                setBiddingLoading(true);
                const token = localStorage.getItem('token');
                const response = await fetch(`${API_BASE_URL}/products/user/${user.id}/bidding`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (response.ok) {
                    const data = await response.json();
                    setBiddingProducts(data);
                } else {
                    console.log('No se pudieron cargar las pujas activas');
                }
            } catch (err) {
                console.error('Error al cargar pujas activas:', err);
            } finally {
                setBiddingLoading(false);
            }
        };

        loadUserProducts();
        loadBiddingProducts();
    }, [user, navigate]);

    const handleDelete = async (id: number) => {
        if (window.confirm('¿Estás seguro de que quieres eliminar este producto?')) {
            try {
                setError(null);
                setDeleteLoading(id);
                await deleteProduct(id);
                setProducts(products.filter(product => product.id !== id));
                alert('Producto eliminado exitosamente');
            } catch (err) {
                const errorMessage = err instanceof Error ? err.message : 'Error al eliminar el producto';
                setError(errorMessage);
                console.error('Error al eliminar:', err);
            } finally {
                setDeleteLoading(null);
            }
        }
    };

    if (!user) return null;
    if (loading) return <div className="loading">Cargando tus productos...</div>;
    if (error) return <div className="error">{error}</div>;

    return (
        <div className="perfil-container">
            <h1>Mi Perfil</h1>
            <section className="credenciales-usuario">
                <h2>Credenciales</h2>
                <p><strong>Nombre:</strong> {user.nombre}</p>
                <p><strong>Email:</strong> {user.email}</p>
                <button className="logout-button" onClick={logout}>Cerrar sesión</button>
            </section>

            <section className="mis-pujas">
                <h2>Productos pujando</h2>
                {biddingLoading ? (
                    <p className="loading-small">Cargando pujas activas...</p>
                ) : biddingProducts.length === 0 ? (
                    <p className="no-products">No tienes pujas activas</p>
                ) : (
                    <div className="products-grid">
                        {biddingProducts.map((product) => (
                            <div 
                                key={product.id} 
                                className="product-card"
                                onClick={() => navigate(`/producto/${product.id}`)}
                                style={{ cursor: 'pointer' }}
                            >
                                <img src={product.imagen} alt={product.titulo} />
                                <h4>{product.titulo}</h4>
                                <p className="price blue">€{product.subasta_precio_actual}</p>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <section className="mis-productos">
                <h2>Productos vendiendo</h2>
                {loading ? (
                    <p className="loading-small">Cargando tus productos...</p>
                ) : products.length === 0 ? (
                    <p className="no-products">No tienes productos publicados</p>
                ) : (
                    <div className="products-grid">
                        {products.map((product) => (
                            <div 
                                key={product.id} 
                                className="product-card"
                                onClick={() => navigate(`/producto/${product.id}`)}
                                style={{ cursor: 'pointer' }}
                            >
                                <img 
                                    src={product.imagen}
                                    alt={product.titulo}
                                />
                                <h4>{product.titulo}</h4>
                                <p className={`price ${product.tipo_venta === 'subasta' ? 'blue' : 'green'}`}>
                                    €{product.precio}
                                </p>
                                <button 
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleDelete(product.id);
                                    }}
                                    className="eliminar-btn"
                                    disabled={deleteLoading === product.id}
                                >
                                    {deleteLoading === product.id ? 'Eliminando...' : 'Eliminar'}
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
};

export default Perfil; 