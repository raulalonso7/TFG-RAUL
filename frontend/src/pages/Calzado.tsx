import React from 'react';
import ProductCategoryPage from '../components/ProductCategoryPage';

const Calzado: React.FC = () => {
    return (
        <ProductCategoryPage
            title="Calzado"
            category="calzado"
            emptyMessage="No hay productos de calzado disponibles en este momento"
        />
    );
};

export default Calzado;
