import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header.tsx';
import Footer from './components/Footer.tsx';
import NavBar from './components/NavBar.tsx';
import Home from './pages/Home.tsx';
import Perfil from './pages/Perfil.tsx';
import ProductDetail from './pages/ProductDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import Loading from './components/Loading';
import './App.css';
import './assets/styles/home.css';
import { AuthProvider } from './context/AuthProvider';
import { LoadingProvider } from './context/LoadingProvider';
import { useLoading } from './hooks/useLoading';

// Importación de las paginas de nuestra web para el reactrouterdom
import Novedades from './pages/Novedades.tsx';
import Ofertas from './pages/Ofertas.tsx';
import Arte from './pages/Arte.tsx';
import Ropa from './pages/Ropa.tsx';
import Calzado from './pages/Calzado.tsx';
import Joyería from './pages/Joyeria.tsx';
import Subastas from './pages/Subastas.tsx';
import Coleccionismo from './pages/Coleccionismo';
import SubirProducto from './pages/SubirProducto';
import Favoritos from './pages/Favoritos';
import AdminPanel from './pages/AdminPanel';

const AppContent: React.FC = () => {
  const { isLoading, loadingMessage } = useLoading();

  return (
    <>
      {isLoading && <Loading fullScreen message={loadingMessage} />}
      <Router>
        <div className="app-container">
          <Header />
          <NavBar />
          <main className="main-content">
            {/* Todas las rutas del react-router-dom */}
            <Routes>
              <Route path="/novedades" element={<Novedades />} />
              <Route path="/ofertas" element={<Ofertas />} />
              <Route path="/arte" element={<Arte />} />
              <Route path="/ropa" element={<Ropa />} />
              <Route path="/calzado" element={<Calzado />} />
              <Route path="/joyeria" element={<Joyería />} />
              <Route path="/subastas" element={<Subastas />} />
              <Route path="/coleccionismo" element={<Coleccionismo />} />
              <Route path="/perfil" element={<Perfil />} />
              <Route path="/producto/:id" element={<ProductDetail />} />
              <Route path="/subir-producto" element={<SubirProducto />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/" element={<Home />} />
              <Route path="/favoritos" element={<Favoritos />} />
              <Route path="/admin" element={<AdminPanel />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </>
  );
};

const App: React.FC = () => {
  return (
    <LoadingProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </LoadingProvider>
  );
};

export default App;
