import React, { useState, useEffect } from 'react';
import { getProducts, deleteProduct } from '../services/api';
import Loading from './Loading';
import { useLoading } from '../hooks/useLoading';
import { useAuth } from '../hooks/useAuth';
import '../assets/styles/ProductList.css';

interface Product {
    id: number;
    titulo: string;
    descripcion: string;
    precio: number;
    categoria?: string;
    tipo_venta?: string;
    imagen?: string;
    estado?: string;
}

const ProductList: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [deleteLoading, setDeleteLoading] = useState<number | null>(null);
    const { setLoading: setGlobalLoading, setLoadingMessage } = useLoading();
    const { user } = useAuth();

    const loadProducts = async () => {
        try {
            setLoading(true);
            setError(null);
            
            // Función que se ejecuta cuando detectamos que el servidor está despertando
            const handleServerWakeUp = () => {
                setGlobalLoading(true);
                setLoadingMessage('Despertando el servidor...');
            };

            const data = await getProducts(handleServerWakeUp) as Product[];
            setProducts(data);
            setGlobalLoading(false);
        } catch (err) {
            setError('Error al cargar los productos');
            console.error('Error al cargar productos:', err);
            setGlobalLoading(false);
        } finally {
            setLoading(false);
        }
    };

    // Función para eliminar un producto
    const handleDelete = async (id: number) => {
        if (window.confirm('¿Estás seguro de que quieres eliminar este producto?')) {
            try {
                setError(null);
                setDeleteLoading(id);
                
                const token = localStorage.getItem('token');
                const handleServerWakeUp = () => {
                    setGlobalLoading(true);
                    setLoadingMessage('Despertando el servidor...');
                };

                await deleteProduct(id, token || undefined, handleServerWakeUp);
                // Actualizar la lista después de eliminar
                setProducts(products.filter(product => product.id !== id));
                setGlobalLoading(false);
                // Mostrar mensaje de éxito
                alert('Producto eliminado exitosamente');
            } catch (err) {
                setError('Error al eliminar el producto');
                console.error('Error al eliminar:', err);
                setGlobalLoading(false);
            } finally {
                setDeleteLoading(null);
            }
        }
    };

    // Cargar productos
    useEffect(() => {
        loadProducts();
    }, []); 

    if (loading) return <Loading message="Cargando productos..." />;
    if (error) return <div className="error">{error}</div>;

    return (
        <div className="product-list">
            <h2>Lista de Productos</h2>
            {products.length === 0 ? (
                <p>No hay productos disponibles</p>
            ) : (
                <div className="products-grid">
                    {products.map((product) => (
                        <div key={product.id} className="product-card">
                            <h3>{product.titulo}</h3>
                            <p>{product.descripcion}</p>
                            <p className="price">${product.precio}</p>
                            <button 
                                onClick={() => handleDelete(product.id)}
                                className="delete-button"
                                disabled={deleteLoading === product.id}
                            >
                                {deleteLoading === product.id ? 'Eliminando...' : 'Eliminar'}
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ProductList; 