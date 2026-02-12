import { API_BASE_URL } from '../config/api';

const ADMIN_API_BASE_URL = `${API_BASE_URL}/admin`;

// Interfaz como se ve Usuario en el panel
export interface AdminUser {
    id: number;
    nombre: string;
    email: string;
    rol: string;
    fecha_registro: string;
    total_productos: number;
}

// Interfaz como se ve un Producto en el panel
export interface AdminProduct {
    id: number;
    titulo: string;
    descripcion: string;
    precio: number;
    categoria: string;
    estado: string;
    tipo_venta: string;
    fecha_publicacion: string;
    vendedor_nombre: string;
    vendedor_email: string;
    precio_actual?: number;
}

// Interfaz como se ve una Transaccion en el panel
export interface AdminTransaction {
    id: number;
    titulo: string;
    precio: number;
    fecha_venta: string;
    vendedor_nombre: string;
    vendedor_email: string;
    categoria: string;
    tipo_venta: string;
}

// Saca el token del navegador
const getAuthToken = (): string | null => {
    return localStorage.getItem('token');
};

// Hace peticiones al servidor con el token del admin
const makeRequest = async <T>(endpoint: string, options: RequestInit = {}): Promise<T> => {
    const token = getAuthToken();
    
    const defaultOptions: RequestInit = {
        headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        ...options,
    };

    const response = await fetch(`${ADMIN_API_BASE_URL}${endpoint}`, defaultOptions);
    
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Error del servidor' }));
        throw new Error(errorData.message || `Error ${response.status}`);
    }

    return response.json();
};

export const adminService = {
    
    // Trae todos los usuario
    getUsers: (): Promise<AdminUser[]> => makeRequest('/users'),
    
    // Cambia los datos de un usuario
    updateUser: (id: number, userData: Partial<AdminUser>): Promise<AdminUser> => 
        makeRequest(`/users/${id}`, {
            method: 'PUT',
            body: JSON.stringify(userData),
        }),
    
    // Borra un usuario 
    deleteUser: (id: number): Promise<{ message: string }> => 
        makeRequest(`/users/${id}`, {
            method: 'DELETE',
        }),

    // Trae todos los productos 
    getProducts: (): Promise<AdminProduct[]> => makeRequest('/products'),
    
    // Cambia los datos de un producto
    updateProduct: (id: number, productData: Partial<AdminProduct>): Promise<AdminProduct> => 
        makeRequest(`/products/${id}`, {
            method: 'PUT',
            body: JSON.stringify(productData),
        }),
    
    // Borra un producto 
    deleteProduct: (id: number): Promise<{ message: string }> => 
        makeRequest(`/products/${id}`, {
            method: 'DELETE',
        }),

    // Trae todas las ventas realizadas
    getTransactions: (): Promise<AdminTransaction[]> => makeRequest('/transactions'),
}; 