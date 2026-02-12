import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaHeart, FaBell, FaUser, FaInstagram, FaTwitter, FaTiktok } from "react-icons/fa";
import "../assets/styles/footer.css"; 


// Footer component
const Footer: React.FC = () => {
    const navigate = useNavigate();

    return (
        <footer className="footer">
            
            <div className="cajaizquierdafooter">
            <div className="logo" onClick={() => navigate('/')}>
                <img src="/logo.png" alt="Logo Footer" />
            </div>
            </div>

            <div className="cajacentralfooter">
                <nav className="nav-menu">
                    <Link to="/">Home</Link>
                    <Link to="/novedades">Novedades</Link>
                    <Link to="/ofertas">Ofertas</Link>
                    <Link to="/arte">Arte</Link>
                    <Link to="/ropa">Ropa</Link>
                    <Link to="/calzado">Calzado</Link>
                    <Link to="/joyeria">Joyería</Link>
                    <Link to="/subastas">Subastas</Link>
                </nav>
                <div className="social-icons">
                    <a href="#" className="social-icon-link" aria-label="Instagram">
                        <FaInstagram className="social-icon-svg" />
                    </a>
                    <a href="#" className="social-icon-link" aria-label="Twitter">
                        <FaTwitter className="social-icon-svg" />
                    </a>
                    <a href="#" className="social-icon-link" aria-label="TikTok">
                        <FaTiktok className="social-icon-svg" />
                    </a>
                </div>
            </div>
            
            <div className="cajaderechafooter">
                <Link to="/favoritos" className="footer-icon-link">
                    <FaHeart className="footer-icon-svg" />
                </Link>
                <div className="footer-icon-link">
                    <FaBell className="footer-icon-svg" />
                </div>
                <Link to="/perfil" className="footer-icon-link">
                    <FaUser className="footer-icon-svg" />
                </Link>
            </div>
        </footer>
    );
};

export default Footer;
