import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import '../assets/styles/Favoritos.css';
import LikeButton from '../components/LikeButton';
import { API_BASE_URL } from '../config/api';

interface Product {
    id: number;
    titulo: string;
    descripcion: string;
    categoria: string;
    categoria_extra: string;
    precio: number;
    tipo_venta: string;
    fecha_publicacion: string;
    estado: string;
    usuario_id: number;
    imagen: string;
}

const Favoritos: React.FC = () => {
    const [favorites, setFavorites] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchFavorites = async () => {
            if (!user) {
                navigate('/login');
                return;
            }

            try {
                const response = await fetch(`${API_BASE_URL}/likes/user`, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                });

                if (!response.ok) {
                    throw new Error('Error al obtener favoritos');
                }

                const data = await response.json();
                setFavorites(data);
            } catch (error) {
                console.error('Error:', error);
                setError('Error al cargar los favoritos');
            } finally {
                setLoading(false);
            }
        };

        fetchFavorites();
    }, [user, navigate]);
        // Evitar la navegación si el click fue en el botón de like
    const handleProductClick = (productId: number, event: React.MouseEvent) => {
        if ((event.target as HTMLElement).closest('.like-button')) {
            return;
        }
        navigate(`/producto/${productId}`);
    };

    if (loading) return <div>Cargando favoritos...</div>;
    if (error) return <div>{error}</div>;
    if (!user) return <div>Debes iniciar sesión para ver tus favoritos</div>;

    return (
        <main className="favoritos-container">
            <h1>Mis Favoritos</h1>
            {favorites.length === 0 ? (
                <div className="no-favorites">
                    <p>No tienes productos favoritos</p>
                </div>
            ) : (
                <div className="productos">
                    {favorites.map((product) => (
                        <div 
                            key={product.id} 
                            className="producto_card"
                            onClick={(e) => handleProductClick(product.id, e)}
                        >
                            <LikeButton productId={product.id} />
                            <img src={product.imagen} alt={product.titulo} />
                            <div className="producto_info">
                                <h3>{product.titulo}</h3>
                                <p className="product-description">{product.descripcion}</p>
                                <p className={product.tipo_venta === 'subasta' ? 'price subasta' : 'price directa'}>
                                    {product.precio.toFixed(2)}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </main>
    );
};

export default Favoritos;