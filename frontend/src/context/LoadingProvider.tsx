import React, { useState, ReactNode } from 'react';
import { LoadingContext } from './LoadingContext';

interface LoadingProviderProps {
    children: ReactNode;
}

export const LoadingProvider: React.FC<LoadingProviderProps> = ({ children }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('Cargando...');

    const setLoading = (loading: boolean) => {
        setIsLoading(loading);
    };

    return (
        <LoadingContext.Provider
            value={{
                isLoading,
                setLoading,
                loadingMessage,
                setLoadingMessage,
            }}
        >
            {children}
        </LoadingContext.Provider>
    );
};

