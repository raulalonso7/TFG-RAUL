// src/pages/Subastas.tsx

import React from 'react';
import ProductCategoryPage from '../components/ProductCategoryPage';

const Ropa: React.FC = () => {
    return (
        <ProductCategoryPage
            title="Ropa"
            category="ropa"
            emptyMessage="No hay ropa disponible en este momento"
        />
    );
};

export default Ropa;
