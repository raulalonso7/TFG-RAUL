import React from 'react';
import ProductCategoryPage from '../components/ProductCategoryPage';

const Arte: React.FC = () => {
    return (
        <ProductCategoryPage
            title="Arte"
            category="arte"
            emptyMessage="No hay pinturas disponibles en este momento"
        />
    );
};

export default Arte;
