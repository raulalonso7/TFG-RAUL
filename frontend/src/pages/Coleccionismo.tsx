import React from 'react';
import ProductCategoryPage from '../components/ProductCategoryPage';

const Coleccionismo: React.FC = () => {
    return (
        <ProductCategoryPage
            title="Coleccionismo"
            minPrice={1000}
            emptyMessage="No hay productos de coleccionismo disponibles en este momento"
        />
    );
};

export default Coleccionismo; 