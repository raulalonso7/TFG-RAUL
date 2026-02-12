// src/pages/Subastas.tsx

import React from 'react';
import ProductCategoryPage from '../components/ProductCategoryPage';

const Joyeria: React.FC = () => {
    return (
        <ProductCategoryPage
            title="Joyería"
            category="joyería"
            emptyMessage="No hay joyería disponible en este momento"
        />
    );
};

export default Joyeria;
