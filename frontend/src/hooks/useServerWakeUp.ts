import { useCallback } from 'react';
import { useLoading } from './useLoading';

/**
 * Hook personalizado para manejar el despertar del servidor de Render
 * Retorna una función que se puede pasar a las llamadas API
 */
export const useServerWakeUp = () => {
    const { setLoading, setLoadingMessage } = useLoading();

    const handleServerWakeUp = useCallback(() => {
        setLoading(true);
        setLoadingMessage('Despertando el servidor...');
    }, [setLoading, setLoadingMessage]);

    const stopLoading = useCallback(() => {
        setLoading(false);
    }, [setLoading]);

    return { handleServerWakeUp, stopLoading };
};

