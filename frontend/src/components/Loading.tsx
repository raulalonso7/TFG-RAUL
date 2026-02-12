import React from 'react';
import '../assets/styles/Loading.css';

interface LoadingProps {
    message?: string;
    fullScreen?: boolean;
}

const Loading: React.FC<LoadingProps> = ({ 
    message = 'Cargando...', 
    fullScreen = false 
}) => {
    if (fullScreen) {
        return (
            <div className="loading-overlay">
                <div className="loading-container">
                    <div className="loading-spinner">
                        <div className="spinner-ring"></div>
                        <div className="spinner-ring"></div>
                        <div className="spinner-ring"></div>
                        <div className="spinner-ring"></div>
                    </div>
                    <p className="loading-message">{message}</p>
                    <p className="loading-submessage">Despertando el servidor...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="loading-inline">
            <div className="loading-spinner-small">
                <div className="spinner-ring"></div>
                <div className="spinner-ring"></div>
                <div className="spinner-ring"></div>
                <div className="spinner-ring"></div>
            </div>
            <p>{message}</p>
        </div>
    );
};

export default Loading;

