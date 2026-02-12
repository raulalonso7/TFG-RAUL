import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProducts } from '../services/api';
import LikeButton from '../components/LikeButton';
import Loading from '../components/Loading';
import { useLoading } from '../hooks/useLoading';
import "../assets/styles/home.css";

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

const Home: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentSlide, setCurrentSlide] = useState(0);
    const navigate = useNavigate();
    const { setLoading: setGlobalLoading, setLoadingMessage } = useLoading();
    
    /*Use effect que nos traiga los productos con la funcion de nuestra api*/
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                // Función que se ejecuta cuando detectamos que el servidor está despertando
                const handleServerWakeUp = () => {
                    setGlobalLoading(true);
                    setLoadingMessage('Despertando el servidor...');
                };

                const data = await getProducts(handleServerWakeUp) as Product[];
                setProducts(data);
                setLoading(false);
                setGlobalLoading(false);
            } catch {
                alert('Error al cargar los productos');
                setLoading(false);
                setGlobalLoading(false);
            }
        };

        fetchProducts();
    }, [setGlobalLoading, setLoadingMessage]);

    /*Cortamos los productos que vamos a usar por su categoria*/
    const destacados = products.slice(0, 3);
    const arte = products.filter(product => product.categoria === 'arte').slice(0, 12);
    const ofertas = products.filter(product => product.categoria_extra === 'ofertas').slice(0, 12);

    /*Funciones carrousel pasar y previo*/
    const nextSlide = () => {
        if (currentSlide < destacados.length - 1) {
            setCurrentSlide(currentSlide + 1);
        } else {
            setCurrentSlide(0);
        }
    };

    const prevSlide = () => {
        if (currentSlide > 0) {
            setCurrentSlide(currentSlide - 1);
        } else {
            setCurrentSlide(destacados.length - 1);
        }
    };
    /*Funcion que nos lleva al producto*/
    const llevarProducto = (productId: number, event: React.MouseEvent) => {
        if ((event.target as HTMLElement).closest('.like-button')) {
            return;
        }
        navigate(`/producto/${productId}`);
    };
    /*Funcion que nos lleva a la sección*/
    const llevarSeccion = (section: string) => {
        navigate(`/${section.toLowerCase()}`);
    };

    if (loading) {
        return <Loading message="Cargando productos..." />;
    }

    if (products.length === 0) {
        return <div>No hay productos disponibles</div>;
    }


    return (
        <main>
            {destacados.length > 0 && (
                <div className="carousel-container">
                    <div className="carousel">
                        <div className="carousel-slide active">
                            <div className="carousel-content">
                                <img 
                                    src={destacados[currentSlide]?.imagen || '/placeholder-image.png'} 
                                    alt={destacados[currentSlide]?.titulo}
                                    className="carousel-image"
                                    onError={(e) => {
                                        e.currentTarget.src = '/placeholder-image.png';
                                    }}
                                />
                                <div className="carousel-info">
                                    <h2>{destacados[currentSlide]?.titulo}</h2>
                                    <p className={`price ${destacados[currentSlide]?.tipo_venta === 'subasta' ? 'subasta' : 'directa'}`}>
                                        {destacados[currentSlide]?.precio.toFixed(2)}
                                    </p>
                                    <button 
                                        className="carousel-button"
                                        onClick={() => navigate(`/producto/${destacados[currentSlide]?.id}`)}
                                    >
                                        Ver Producto
                                    </button>
                                </div>
                            </div>
                        </div>
                        <button className="carousel-button prev" onClick={prevSlide}>❮</button>
                        <button className="carousel-button next" onClick={nextSlide}>❯</button>
                    </div>
                </div>
            )}

            <div className='cajaproductos'>
                <div className='productos_titulo'>
                    <p onClick={() => llevarSeccion('arte')}>ARTE 🖼️</p>
                    <p onClick={() => llevarSeccion('arte')}>VER TODO 🡲</p>
                </div>
                <div className="productos">
                    {arte.map((product) => (
                        <div 
                            key={product.id} 
                            className="producto_card"
                            onClick={(e) => llevarProducto(product.id, e)}
                        >
                            <LikeButton productId={product.id} />
                            <img 
                                src={product.imagen || '/placeholder-image.png'} 
                                alt={product.titulo}
                                onError={(e) => {
                                    e.currentTarget.src = '/placeholder-image.png';
                                }}
                            />
                            <div className="producto_info">
                                <h3>{product.titulo}</h3>
                                <p className="product-id">ID: {product.id}</p>
                                <p className="product-description">{product.descripcion}</p>
                                    <p className={product.tipo_venta === 'subasta' ? 'price subasta' : 'price directa'}>
                                        {product.precio.toFixed(2)}
                                    </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="coleccionismo" onClick={() => llevarSeccion('coleccionismo')}>
                <h2>COLECCIONISMO 🡲</h2>
                <img src="/pokemon-cards.jpg" alt="Colección de cartas Pokémon" />
            </div>

            <div className='cajaproductos ofertas'>
                <div className='productos_titulo'>
                    <p onClick={() => llevarSeccion('ofertas')}>OFERTAS 🔥</p>
                    <p onClick={() => llevarSeccion('ofertas')}>VER TODO 🡲</p>
                </div>
                <div className="productos">
                    {ofertas.map((product) => (
                        <div 
                            key={product.id} 
                            className="producto_card"
                            onClick={(e) => llevarProducto(product.id, e)}
                        >
                            <LikeButton productId={product.id} />
                            <img 
                                src={product.imagen || '/placeholder-image.png'} 
                                alt={product.titulo}
                                onError={(e) => {
                                    e.currentTarget.src = '/placeholder-image.png';
                                }}
                            />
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
            </div>
        </main>
    );
};

export default Home;
