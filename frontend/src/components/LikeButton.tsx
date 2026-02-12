import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { FaHeart } from 'react-icons/fa';
import '../assets/styles/LikeButton.css';
import { API_BASE_URL } from '../config/api';


interface LikeButtonProps {
    productId: number;
    initialLiked?: boolean;
    onLikeChange?: (liked: boolean) => void;
}

const LikeButton: React.FC<LikeButtonProps> = ({ productId, initialLiked = false, onLikeChange }) => {
    const [isLiked, setIsLiked] = useState(initialLiked);
    const [isLoading, setIsLoading] = useState(false);
    const { user } = useAuth();

    useEffect(() => {
        const verificarLike = async () => {
            if (!user) return;
            try {
                const response = await fetch(`${API_BASE_URL}/likes/check/${productId}`, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                });
                if (response.ok) {
                    const data = await response.json();
                    setIsLiked(data.isLiked);
                }
            } catch {
                console.log('Error al verificar like');
            }
        };
        verificarLike();
    }, [productId, user]);

    const cambiarLike = async () => {
        if (!user) {
            alert('Debes iniciar sesión para dar me gusta');
            return;
        }

        setIsLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/likes/${productId}`, {
                method: isLiked ? 'DELETE' : 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            if (response.ok) {
                setIsLiked(!isLiked);
                onLikeChange?.(!isLiked);
            } else {
                alert('Error al procesar el like');
            }
        } catch {
            alert('Error al procesar el like');
        } finally {
            setIsLoading(false);
        }
    };


    
    return (
        <button 
            className={`like-button ${isLiked ? 'liked' : ''}`}
            onClick={cambiarLike}
            disabled={isLoading}
            aria-label={isLiked ? "Quitar de favoritos" : "Añadir a favoritos"}
        >
            <FaHeart className="like-icon" />
        </button>
    );
};

export default LikeButton;