const express = require('express');
const router = express.Router();
const { pool } = require('../database/db');
const adminMiddleware = require('../middleware/adminMiddleware');

// Usamos verificación de si es administrador para todas las rutas
router.use(adminMiddleware);


// Obtener todos los usuarios
router.get('/users', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                id, 
                nombre, 
                email, 
                rol, 
                fecha_registro,
                (SELECT COUNT(*) FROM productos WHERE usuario_id = usuario.id) as total_productos
            FROM usuario 
            ORDER BY fecha_registro DESC
        `);
        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener usuarios:', error);
        res.status(500).json({ error: 'Error al obtener usuarios' });
    }
});

// Actualizar usuario
router.put('/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, email, rol } = req.body;

        const result = await pool.query(
            'UPDATE usuario SET nombre = $1, email = $2, rol = $3 WHERE id = $4 RETURNING id, nombre, email, rol',
            [nombre, email, rol, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error al actualizar usuario:', error);
        res.status(500).json({ error: 'Error al actualizar usuario' });
    }
});

// Eliminar usuario
router.delete('/users/:id', async (req, res) => {
    const client = await pool.connect();
    try {
        const { id } = req.params;

        await client.query('BEGIN');

        // Verificar que no es el último administrador
        const adminCount = await client.query(
            'SELECT COUNT(*) FROM usuario WHERE rol = $1',
            ['admin']
        );

        const userToDelete = await client.query(
            'SELECT rol FROM usuario WHERE id = $1',
            [id]
        );

        if (userToDelete.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        if (userToDelete.rows[0].rol === 'admin' && parseInt(adminCount.rows[0].count) <= 1) {
            await client.query('ROLLBACK');
            return res.status(400).json({ error: 'No se puede eliminar el último administrador' });
        }

        await client.query('DELETE FROM productos WHERE usuario_id = $1', [id]);
        await client.query('DELETE FROM usuario WHERE id = $1', [id]);
        await client.query('COMMIT');
        
        res.json({ message: 'Usuario eliminado exitosamente' });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error al eliminar usuario:', error);
        res.status(500).json({ error: 'Error al eliminar usuario' });
    } finally {
        client.release();
    }
});


// Obtener todos los productos
router.get('/products', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                p.*,
                u.nombre as vendedor_nombre,
                u.email as vendedor_email,
                CASE 
                    WHEN p.tipo_venta = 'subasta' THEN s.precio_actual
                    ELSE p.precio
                END as precio_actual
            FROM productos p
            LEFT JOIN usuario u ON p.usuario_id = u.id
            LEFT JOIN subasta s ON p.id = s.producto_id
            ORDER BY p.fecha_publicacion DESC
        `);
        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener productos:', error);
        res.status(500).json({ error: 'Error al obtener productos' });
    }
});

// Actualizar producto
router.put('/products/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { titulo, descripcion, precio, categoria, estado } = req.body;

        const result = await pool.query(
            'UPDATE productos SET titulo = $1, descripcion = $2, precio = $3, categoria = $4, estado = $5 WHERE id = $6 RETURNING *',
            [titulo, descripcion, precio, categoria, estado, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Producto no encontrado' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error al actualizar producto:', error);
        res.status(500).json({ error: 'Error al actualizar producto' });
    }
});

// Eliminar producto
router.delete('/products/:id', async (req, res) => {
    const client = await pool.connect();
    try {
        const { id } = req.params;

        await client.query('BEGIN');

        // Eliminar subastas relacionadas si existen
        await client.query('DELETE FROM subasta WHERE producto_id = $1', [id]);

        // Eliminar producto
        const result = await client.query('DELETE FROM productos WHERE id = $1 RETURNING *', [id]);

        if (result.rows.length === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ error: 'Producto no encontrado' });
        }

        await client.query('COMMIT');
        res.json({ message: 'Producto eliminado exitosamente' });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error al eliminar producto:', error);
        res.status(500).json({ error: 'Error al eliminar producto' });
    } finally {
        client.release();
    }
});


// Coger estadísticas
router.get('/stats', async (req, res) => {
    try {
        const stats = await pool.query(`
            SELECT 
                (SELECT COUNT(*) FROM usuario) as total_usuarios,
                (SELECT COUNT(*) FROM productos) as total_productos,
                (SELECT COUNT(*) FROM productos WHERE estado = 'disponible') as productos_disponibles,
                (SELECT COUNT(*) FROM productos WHERE estado = 'vendido') as productos_vendidos,
                (SELECT COUNT(*) FROM subasta WHERE fecha_fin > CURRENT_TIMESTAMP) as subastas_activas,
                (SELECT COALESCE(SUM(precio), 0) FROM productos WHERE estado = 'vendido') as ingresos_totales
        `);

        res.json(stats.rows[0]);
    } catch (error) {
        console.error('Error al obtener estadísticas:', error);
        res.status(500).json({ error: 'Error al obtener estadísticas' });
    }
});



// Coger historial de transacciones
router.get('/transactions', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                p.id,
                p.titulo,
                p.precio,
                p.fecha_publicacion as fecha_venta,
                vendedor.nombre as vendedor_nombre,
                vendedor.email as vendedor_email,
                p.categoria,
                p.tipo_venta
            FROM productos p
            LEFT JOIN usuario vendedor ON p.usuario_id = vendedor.id
            WHERE p.estado = 'vendido'
            ORDER BY p.fecha_publicacion DESC
        `);
        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener transacciones:', error);
        res.status(500).json({ error: 'Error al obtener transacciones' });
    }
});

module.exports = router; 