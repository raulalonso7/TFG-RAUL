import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import '../assets/styles/Novedades.css';
import { API_BASE_URL } from '../config/api';

interface Product {
    id: number;
    titulo: string;
    descripcion: string;
    precio: number;
    categoria: string;
    categoria_extra: string;
    imagen: string;
    tipo_venta: string;
}

const Novedades: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();
    const scrollRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/products`);
                if (!response.ok) {
                    throw new Error('Error al cargar los productos');
                }
                const data = await response.json();
                const novedadesProducts = data.filter((product: Product) => 
                    product.categoria_extra === 'novedades'
                );
                setProducts(novedadesProducts);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Error al cargar los productos');
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    const scrollLeft = (categoria: string) => {
        const element = scrollRefs.current[categoria];
        if (element) {
            element.scrollBy({ left: -300, behavior: 'smooth' });
        }
    };

    const scrollRight = (categoria: string) => {
        const element = scrollRefs.current[categoria];
        if (element) {
            element.scrollBy({ left: 300, behavior: 'smooth' });
        }
    };

    // Funcion que uso para agrupar productos por categoria
    const productsByCategory = products.reduce((acc, product) => {
        if (!acc[product.categoria]) {
            acc[product.categoria] = [];
        }
        acc[product.categoria].push(product);
        return acc;
    }, {} as Record<string, Product[]>);

    if (loading) {
        return <div>Cargando productos...</div>;
    }

    if (error) {
        return <div>{error}</div>;
    }

    if (products.length === 0) {
        return <div className="no-products">No hay productos nuevos disponibles</div>;
    }

    return (
        <div className="novedades-container">
            <h1>Novedades</h1>
            {Object.entries(productsByCategory).map(([categoria, productos]) => (
                <div key={categoria} className="category-section">
                    <h2>{categoria.charAt(0).toUpperCase() + categoria.slice(1)}</h2>
                    <div className="product-grid-container">
                        <button 
                            className="scroll-button scroll-button-left"
                            onClick={() => scrollLeft(categoria)}
                            aria-label="Deslizar izquierda"
                        >
                            <FaChevronLeft />
                        </button>
                        <div 
                            className="product-grid"
                            ref={(el) => {
                                scrollRefs.current[categoria] = el;
                            }}
                        >
                            {productos.map((product) => (
                                <div 
                                    key={product.id} 
                                    className="product-card"
                                    data-tipo={product.tipo_venta}
                                    onClick={() => navigate(`/producto/${product.id}`)}
                                >
                                    <div className="product-image">
                                        <img 
                                            src={product.imagen} 
                                            alt={product.titulo}
                                            onError={(e) => {
                                                const target = e.target as HTMLImageElement;
                                                target.src = '/placeholder-image.png';
                                            }}
                                        />
                                    </div>
                                    <div className="product-info">
                                        <h3>{product.titulo}</h3>
                                        <p className="product-description">{product.descripcion}</p>
                                        <p className={`price ${product.tipo_venta === 'subasta' ? 'subasta' : ''}`}>
                                            {product.precio.toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button 
                            className="scroll-button scroll-button-right"
                            onClick={() => scrollRight(categoria)}
                            aria-label="Deslizar derecha"
                        >
                            <FaChevronRight />
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default Novedades;