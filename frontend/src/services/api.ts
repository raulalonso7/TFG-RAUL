import { apiGet, apiDelete } from '../utils/apiWrapper';

// Funciones api conseguirproductos por id y eliminar producto por id

// Trae todos los productos de la base de datos
export const getProducts = async (onServerWakeUp?: () => void) => {
    try {
        console.log('Obteniendo productos...');
        const data = await apiGet('/products', onServerWakeUp);
        console.log('Productos obtenidos correctamente');
        return data;
    } catch (error) {
        console.log('Error obteniendo productos');
        throw error;
    }
};

// Busca un producto específico por su ID
export const getProductById = async (id: number, onServerWakeUp?: () => void) => {
    try {
        return await apiGet(`/products/${id}`, onServerWakeUp);
    } catch (error) {
        console.log('Error obteniendo producto');
        throw error;
    }
};

// Borra un producto de la base de datos
export const deleteProduct = async (id: number, token?: string, onServerWakeUp?: () => void) => {
    try {
        console.log('Eliminando producto...');
        await apiDelete(`/products/${id}`, token, onServerWakeUp);
        console.log('Producto eliminado');
        return { message: 'Producto eliminado correctamente' };
    } catch (error) {
        console.log('Error eliminando producto' + error);
        throw new Error('Error al eliminar el producto');
    }
}; 



