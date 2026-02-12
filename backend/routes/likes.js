const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');

// Función que recibe el pool como parámetro
const likesRouter = (pool) => {
    // Añadir/quitar like
    router.post('/:productId', auth, async (req, res) => {
        try {
            const { productId } = req.params;
            const userId = req.user.id;

            await pool.query(
                'INSERT INTO likes (user_id, product_id) VALUES ($1, $2)',
                [userId, productId]
            );

            res.json({ message: 'Like añadido' });
        } catch (error) {
            console.error('Error al añadir like:', error);
            if (error.code === '23505') {
                res.status(400).json({ error: 'Ya has dado like a este producto' });
            } else {
                res.status(500).json({ 
                    error: 'Error al añadir like',
                    ...(process.env.NODE_ENV !== 'production' && { details: error.message })
                });
            }
        }
    });

    router.delete('/:productId', auth, async (req, res) => {
        try {
            const { productId } = req.params;
            const userId = req.user.id;

            await pool.query(
                'DELETE FROM likes WHERE user_id = $1 AND product_id = $2',
                [userId, productId]
            );

            res.json({ message: 'Like eliminado' });
        } catch (error) {
            console.error('Error al eliminar like:', error);
            res.status(500).json({ 
                error: 'Error al eliminar like',
                ...(process.env.NODE_ENV !== 'production' && { details: error.message })
            });
        }
    });

    // Verificar si un producto está en favoritos
    router.get('/check/:productId', auth, async (req, res) => {
        try {
            const { productId } = req.params;
            const userId = req.user.id;

            const result = await pool.query(
                'SELECT EXISTS(SELECT 1 FROM likes WHERE user_id = $1 AND product_id = $2)',
                [userId, productId]
            );

            res.json({ isLiked: result.rows[0].exists });
        } catch (error) {
            console.error('Error al verificar like:', error);
            res.status(500).json({ 
                error: 'Error al verificar like',
                ...(process.env.NODE_ENV !== 'production' && { details: error.message })
            });
        }
    });

    // Obtener favoritos del usuario
    router.get('/', auth, async (req, res) => {
        try {
            const userId = req.user.id;

            const result = await pool.query(`
                SELECT 
                    p.id,
                    p.titulo,
                    p.descripcion,
                    p.precio,
                    p.categoria,
                    p.tipo_venta,
                    p.imagen,
                    p.fecha_fin,
                    p.usuario_id
                FROM likes l
                JOIN productos p ON l.product_id = p.id
                WHERE l.user_id = $1 AND p.estado = 'disponible'
                ORDER BY l.id DESC
            `, [userId]);

            res.json(result.rows);
        } catch (error) {
            console.error('Error al obtener favoritos:', error);
            res.status(500).json({ error: 'Error al obtener favoritos' });
        }
    });

    // Obtener favoritos del usuario (ruta alternativa para el frontend)
    router.get('/user', auth, async (req, res) => {
        try {
            const userId = req.user.id;

            const result = await pool.query(`
                SELECT 
                    p.id,
                    p.titulo,
                    p.descripcion,
                    p.precio,
                    p.categoria,
                    p.tipo_venta,
                    p.imagen,
                    p.fecha_fin,
                    p.usuario_id
                FROM likes l
                JOIN productos p ON l.product_id = p.id
                WHERE l.user_id = $1 AND p.estado = 'disponible'
                ORDER BY l.id DESC
            `, [userId]);

            res.json(result.rows);
        } catch (error) {
            console.error('Error al obtener favoritos:', error);
            res.status(500).json({ error: 'Error al obtener favoritos' });
        }
    });

    return router;
};

module.exports = likesRouter;