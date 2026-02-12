// src/pages/Subastas.tsx

import React from 'react';
import ProductCategoryPage from '../components/ProductCategoryPage';

const Subastas: React.FC = () => {
    return (
        <ProductCategoryPage
            title="Subastas"
            type="subasta"
            emptyMessage="No hay subastas disponibles en este momento"
        />
    );
};

export default Subastas;
