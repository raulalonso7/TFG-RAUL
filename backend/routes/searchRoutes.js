// Importamos las herramientas necesarias
const express = require('express');
const router = express.Router();

// La función recibe el pool como parámetro
const createSearchRoutes = (pool) => {
    const router = express.Router();

    // Ruta para buscar productos
    router.get('/products', async (req, res) => {
        try {
            const { q } = req.query;
            
            if (!q) {
                return res.status(400).json({ error: 'Se requiere un término de búsqueda' });
            }

            // Verificamos que el pool existe
            if (!pool) {
                console.error('❌ Error: Pool de base de datos no inicializado');
                return res.status(500).json({ 
                    error: 'Error de conexión con la base de datos' 
                });
            }

            const buscarProductosQuery = `
                SELECT id, titulo, descripcion, precio, tipo_venta, imagen
                FROM productos 
                WHERE (LOWER(titulo) LIKE LOWER($1) 
                OR LOWER(descripcion) LIKE LOWER($1))
                AND estado = 'disponible'
                LIMIT 10
            `;
            
            const terminoBusqueda = `%${q}%`;
            
            if (process.env.NODE_ENV !== 'production') {
                console.log('🔍 Ejecutando consulta con término:', terminoBusqueda);
            }
            
            const resultadoBusqueda = await pool.query(buscarProductosQuery, [terminoBusqueda]);
            
            if (process.env.NODE_ENV !== 'production') {
                console.log(`✅ Encontrados ${resultadoBusqueda.rows.length} productos disponibles`);
            }
            
            res.json(resultadoBusqueda.rows);
        } catch (error) {
            console.error('Error en búsqueda:', error);
            res.status(500).json({ 
                error: 'Error al buscar productos',
                ...(process.env.NODE_ENV !== 'production' && { details: error.message })
            });
        }
    });

    return router;
};

module.exports = createSearchRoutes; 