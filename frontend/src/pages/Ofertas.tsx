// src/pages/Subastas.tsx

import React from 'react';
import ProductCategoryPage from '../components/ProductCategoryPage';

const Ofertas: React.FC = () => {
    return (
        <ProductCategoryPage
            title="Ofertas"
            categoryExtra="ofertas"
            emptyMessage="No hay ofertas disponibles en este momento"
        />
    );
};

export default Ofertas;


