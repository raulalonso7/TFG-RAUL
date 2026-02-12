import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FaHeart, FaBell, FaUser } from 'react-icons/fa';
import '../assets/styles/header.css';
import '../assets/styles/SearchBar.css';
import '../App.css'; 
import { useAuth } from '../hooks/useAuth';
import { API_BASE_URL } from '../config/api';

interface Product {
    id: number;
    titulo: string;
    descripcion: string;
    precio: number;
    tipo_venta: string;
    imagen: string;
}
 // Header component
const Header: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [results, setResults] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isHamburgerOpen, setIsHamburgerOpen] = useState(false);
    const navigate = useNavigate();
    const { user, logout, isAuthenticated } = useAuth();

    useEffect(() => {
        const searchProducts = async () => {
            if (searchTerm.length < 2) {
                setResults([]);
                return;
            }

            setIsLoading(true);
            try {
                const response = await fetch(`${API_BASE_URL}/search/products?q=${searchTerm}`);
                if (!response.ok) {
                    throw new Error(`Error HTTP: ${response.status}`);
                }
                const data = await response.json();
                console.log('Datos de búsqueda recibidos:', data);
                setResults(data);
            } catch (error) {
                console.error('Error al buscar productos:', error);
                setResults([]);
            } finally {
                setIsLoading(false);
            }
        };

        const debounceTimer = setTimeout(searchProducts, 300);
        return () => clearTimeout(debounceTimer);
    }, [searchTerm]);

    const handleProductClick = (productId: number) => {
        navigate(`/producto/${productId}`);
        setSearchTerm('');
        setResults([]);
    };

    const handleMenuClick = () => {
        setIsMenuOpen(!isMenuOpen);
    };

    const handleLinkClick = () => {
        setIsMenuOpen(false);
        setIsHamburgerOpen(false);
    };

    const handleLogout = () => {
        logout();
        setIsMenuOpen(false);
        setIsHamburgerOpen(false);
        navigate('/login');
    };

    const toggleHamburgerMenu = () => {
        setIsHamburgerOpen(!isHamburgerOpen);
    };

    return (
        <header className="header">
            <div className="logo-container" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
                <img src="/logo.png" alt="Logo" />
            </div>
            
            <div className="buscador search-container">
                <input 
                    type="text" 
                    placeholder="Busca un articulo aqui" 
                    className="search-input"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <button className="search-button">Buscar</button>
                {isLoading && <div className="search-loading">Buscando...</div>}
                {results.length > 0 && (
                    <div className="search-results">
                        {results.map((product) => (
                            <div
                                key={product.id}
                                className="search-result-item"
                                onClick={() => handleProductClick(product.id)}
                            >
                                <div className="search-result-content">
                                    <div className="search-result-info">
                                        <h4>{product.titulo}</h4>
                                        <p className={`price ${product.tipo_venta === 'subasta' ? 'subasta' : 'directa'}`}>
                                            {product.precio.toFixed(2)}
                                        </p>
                                    </div>
                                    <div className="search-result-image">
                                        <img 
                                            src={product.imagen || '/placeholder-image.png'} 
                                            alt={product.titulo}
                                            onError={(e) => {
                                                e.currentTarget.src = '/placeholder-image.png';
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="icons desktop-icons">
                <Link to="/favoritos" className="header-icon">
                    <FaHeart className="header-icon-svg" />
                </Link>
                <div className="header-icon" onClick={() => {/* TODO: Implementar notificaciones */}}>
                    <FaBell className="header-icon-svg" />
                </div>
                <div className="dropdown">
                    <div className="header-icon" onClick={handleMenuClick}>
                        <FaUser className="header-icon-svg profile-icon" />
                    </div>
                    {isMenuOpen && (
                        <div className="dropdown-menu">
                            {isAuthenticated && user ? (
                                <>
                                    <div className="dropdown-user-info">
                                        <span><strong>{user.nombre}</strong></span>
                                        <span>{user.email}</span>
                                    </div>
                                    <Link to="/perfil" className="dropdown-item" onClick={handleLinkClick}>Mi Perfil</Link>
                                    <Link to="/subir-producto" className="dropdown-item" onClick={handleLinkClick}>Subir Producto</Link>
                                    {user.rol === 'admin' && (
                                        <Link to="/admin" className="dropdown-item admin-link" onClick={handleLinkClick}>
                                            Panel de Administrador
                                        </Link>
                                    )}
                                    <Link to="#" className="dropdown-item logout-item" onClick={(e) => { e.preventDefault(); handleLogout(); }}>Cerrar sesión</Link>
                                </>
                            ) : (
                                <Link to="/login" className="dropdown-item" onClick={handleLinkClick}>Iniciar sesión</Link>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="hamburger-menu">
                <button 
                    className="hamburger-button"
                    onClick={toggleHamburgerMenu}
                >
                    <img src="/hamburguesa.png" alt="Menú" />
                </button>
                
                {isHamburgerOpen && (
                    <div className="hamburger-dropdown">
                        <Link to="/favoritos" className="hamburger-item" onClick={handleLinkClick}>
                            <FaHeart className="hamburger-icon-svg" />
                            <span>Favoritos</span>
                        </Link>
                        <div className="hamburger-item" onClick={() => {/* TODO: Implementar notificaciones */}}>
                            <FaBell className="hamburger-icon-svg" />
                            <span>Notificaciones</span>
                        </div>
                        {isAuthenticated && user ? (
                            <>
                                <div className="hamburger-user-info">
                                    <span><strong>{user.nombre}</strong></span>
                                    <span>{user.email}</span>
                                </div>
                                <Link to="/perfil" className="hamburger-item" onClick={handleLinkClick}>
                                    <FaUser className="hamburger-icon-svg" />
                                    <span>Mi Perfil</span>
                                </Link>
                                <Link to="/subir-producto" className="hamburger-item" onClick={handleLinkClick}>
                                    <span>Subir Producto</span>
                                </Link>
                                {user.rol === 'admin' && (
                                    <Link to="/admin" className="hamburger-item admin-link" onClick={handleLinkClick}>
                                        <span>Panel de Administrador</span>
                                    </Link>
                                )}
                                <Link to="#" className="hamburger-item logout-item" onClick={(e) => { e.preventDefault(); handleLogout(); }}>
                                    <span>Cerrar sesión</span>
                                </Link>
                            </>
                        ) : (
                            <Link to="/login" className="hamburger-item" onClick={handleLinkClick}>
                                <span>Iniciar sesión</span>
                            </Link>
                        )}
                    </div>
                )}
            </div>
        </header>
    );
}

export default Header;
