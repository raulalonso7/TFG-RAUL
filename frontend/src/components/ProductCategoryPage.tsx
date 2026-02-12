import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../assets/styles/estilosPaginasProductos.css';
import LikeButton from './LikeButton';
import { API_BASE_URL } from '../config/api';


// Limite de productos por pagina
const LIMITE_PRODUCTOS = 8;


// Interface para productos
interface Producto {
    id: number;
    categoria: string;
    titulo: string;
    descripcion: string;
    precio: number;
    tipo_venta: string;
    categoria_extra: string;
    imagen: string;
    fecha_fin?: string;
}

// Props de la pagina
interface PropsPaginaCategoria {
    title: string;
    category?: string;
    categoryExtra?: string;
    type?: string;
    minPrice?: number;
    emptyMessage: string;
}



// Componente principal
const ProductCategoryPage: React.FC<PropsPaginaCategoria> = ({ 
    title, 
    category, 
    categoryExtra,
    type,
    minPrice,
    emptyMessage 
}) => {
    // Estados para todo
    const [productos, setProductos] = useState<Producto[]>([]);
    const [productosOriginales, setProductosOriginales] = useState<Producto[]>([]);
    const [ordenarPor, setOrdenarPor] = useState<string>('');
    const [cargando, setCargando] = useState(true);
    const [paginaActual, setPaginaActual] = useState(1);
    const [todosLosProductos, setTodosLosProductos] = useState<Producto[]>([]);
    const navigate = useNavigate();

    // Cargar productos cuando se monta
    useEffect(() => {
        const traerProductos = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/products`);
                if (!response.ok) {
                    console.log('Error al cargar productos');
                    return;
                }
                const datos = await response.json();
                
                // Filtrar productos segun criterios
                let productosFiltrados = datos;
                if (category) {
                    productosFiltrados = productosFiltrados.filter((producto: Producto) => 
                        producto.categoria === category
                    );
                }
                if (categoryExtra) {
                    productosFiltrados = productosFiltrados.filter((producto: Producto) => 
                        producto.categoria_extra === categoryExtra
                    );
                }
                if (type) {
                    productosFiltrados = productosFiltrados.filter((producto: Producto) => 
                        producto.tipo_venta === type
                    );
                }
                if (minPrice) {
                    productosFiltrados = productosFiltrados.filter((producto: Producto) => 
                        producto.precio >= minPrice
                    );
                }
                
                // Filtrar subastas finalizadas
                const ahora = new Date();
                productosFiltrados = productosFiltrados.filter((producto: Producto) => {
                    if (producto.tipo_venta === 'subasta' && producto.fecha_fin) {
                        const fechaFin = new Date(producto.fecha_fin);
                        return fechaFin > ahora;
                    }
                    return true;
                });
                
                setTodosLosProductos(productosFiltrados);
                setProductosOriginales(productosFiltrados);
                setPaginaActual(1);
            } catch {
                console.log('Error cargando productos');
            } finally {
                setCargando(false);
            }
        };

        traerProductos();
    }, [category, categoryExtra, type, minPrice]);



    // Calcular productos para mostrar segun pagina
    useEffect(() => {
        const inicio = (paginaActual - 1) * LIMITE_PRODUCTOS;
        const fin = inicio + LIMITE_PRODUCTOS;
        const productosParaMostrar = todosLosProductos.slice(inicio, fin);
        setProductos(productosParaMostrar);
    }, [paginaActual, todosLosProductos]);


    // Funcion para ordenar
    const manejarOrden = (valor: string) => {
        if (ordenarPor === valor) {
            setOrdenarPor('');
            setTodosLosProductos([...productosOriginales]);
            setPaginaActual(1);
            return;
        }

        setOrdenarPor(valor);
        const productosOrdenados = [...todosLosProductos];
        
        switch (valor) {
            case 'precio-asc':
                productosOrdenados.sort((a, b) => a.precio - b.precio);
                break;
            case 'precio-desc':
                productosOrdenados.sort((a, b) => b.precio - a.precio);
                break;
            case 'nombre-asc':
                productosOrdenados.sort((a, b) => a.titulo.localeCompare(b.titulo));
                break;
            case 'nombre-desc':
                productosOrdenados.sort((a, b) => b.titulo.localeCompare(a.titulo));
                break;
            default:
                break;
        }
        
        setTodosLosProductos(productosOrdenados);
        setPaginaActual(1);
    };


    // Calcular total de paginas
    const totalPaginas = Math.ceil(todosLosProductos.length / LIMITE_PRODUCTOS);

    // Cambiar pagina
    const cambiarPagina = (numeroPagina: number) => {
        if (numeroPagina >= 1 && numeroPagina <= totalPaginas) {
            setPaginaActual(numeroPagina);
        }
    };

    // Manejar click en producto
    const clickProducto = (productoId: number, event: React.MouseEvent) => {
        // No navegar si hicieron click en el like
        if ((event.target as HTMLElement).closest('.like-button')) {
            return;
        }
        navigate(`/producto/${productoId}`);
    };

    if (cargando) {
        return <div className="loading">Cargando productos...</div>;
    }

    
    return (
        <div className="ofertas-container">
            <h1>{title}</h1>
            
            <div className="sort-menu">
                <button 
                    className={`sort-button ${ordenarPor === 'precio-asc' ? 'active' : ''}`}
                    onClick={() => manejarOrden('precio-asc')}
                >
                    Precio: Menor a Mayor
                </button>
                <button 
                    className={`sort-button ${ordenarPor === 'precio-desc' ? 'active' : ''}`}
                    onClick={() => manejarOrden('precio-desc')}
                >
                    Precio: Mayor a Menor
                </button>
                <button 
                    className={`sort-button ${ordenarPor === 'nombre-asc' ? 'active' : ''}`}
                    onClick={() => manejarOrden('nombre-asc')}
                >
                    Nombre: A-Z
                </button>
                <button 
                    className={`sort-button ${ordenarPor === 'nombre-desc' ? 'active' : ''}`}
                    onClick={() => manejarOrden('nombre-desc')}
                >
                    Nombre: Z-A
                </button>
            </div>

            <div className="products-grid">
                {productos.map((producto) => (
                    <div 
                        key={producto.id} 
                        className="product-card"
                        onClick={(e) => clickProducto(producto.id, e)}
                    >
                        <LikeButton productId={producto.id} />
                        <div className="product-image">
                            <img 
                                src={producto.imagen || '/placeholder-image.png'} 
                                alt={producto.titulo}
                                onError={(e) => {
                                    e.currentTarget.src = '/placeholder-image.png';
                                }}
                            />
                        </div>
                        <div className="product-info">
                            <h3>{producto.titulo}</h3>
                            <p className="product-description">{producto.descripcion}</p>
                            <p className={`price ${producto.tipo_venta === 'subasta' ? 'subasta' : 'directa'}`}>
                                {producto.precio.toFixed(2)}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            {productos.length === 0 && (
                <div className="no-products">
                    {emptyMessage}
                </div>
            )}

            {/* Botones de paginacion */}
            {totalPaginas > 1 && (
                <div className="pagination">
                    <button 
                        className="pagination-button"
                        onClick={() => cambiarPagina(paginaActual - 1)}
                    >
                        Anterior
                    </button>
                    
                    {Array.from({ length: totalPaginas }, (_, i) => i + 1).map(numeroPagina => (
                        <button
                            key={numeroPagina}
                            className={`pagination-button ${paginaActual === numeroPagina ? 'active' : ''}`}
                            onClick={() => cambiarPagina(numeroPagina)}
                        >
                            {numeroPagina}
                        </button>
                    ))}
                    
                    <button 
                        className="pagination-button"
                        onClick={() => cambiarPagina(paginaActual + 1)}
                    >
                        Siguiente
                    </button>
                </div>
            )}
        </div>
    );
};

export default ProductCategoryPage; 