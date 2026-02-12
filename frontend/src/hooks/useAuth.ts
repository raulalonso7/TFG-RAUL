import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

// Te da acceso a las funciones de login desde cualquier página
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth debe ser usado dentro de un AuthProvider');
    }
    return context;
}; 