// src/components/NavBar.tsx

import React, { useRef } from 'react';
import { NavLink } from 'react-router-dom'; 
import '../assets/styles/navbar.css'; 

const NavBar: React.FC = () => {
    const navRef = useRef<HTMLDivElement>(null);

    const scrollLeft = () => {
        if (navRef.current) {
            navRef.current.scrollBy({ left: -200, behavior: 'smooth' });
        }
    };

    const scrollRight = () => {
        if (navRef.current) {
            navRef.current.scrollBy({ left: 200, behavior: 'smooth' });
        }
    };

    return (
        <div className="navbar-container">
            <button className="nav-scroll-button nav-scroll-left" onClick={scrollLeft}>
                &#8249;
            </button>
            
            <nav className="navbar" ref={navRef}>
                {/* Usamos NavLink en lugar de <a> para navegación sin recargar */}
                <NavLink to="/novedades">Novedades</NavLink>
                <NavLink to="/ofertas">Ofertas</NavLink>
                <NavLink to="/arte">Arte</NavLink>
                <NavLink to="/ropa">Ropa</NavLink>
                <NavLink to="/calzado">Calzado</NavLink>
                <NavLink to="/joyeria">Joyería</NavLink>
                <NavLink to="/subastas">Subastas</NavLink>
                <NavLink to="/coleccionismo">Coleccionismo</NavLink>
            </nav>

            <button className="nav-scroll-button nav-scroll-right" onClick={scrollRight}>
                &#8250;
            </button>
        </div>
    );
};

export default NavBar;
