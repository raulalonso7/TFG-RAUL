// Importamos las herramientas necesarias
const express = require('express');  // Express es el framework web que usamos
const router = express.Router();    // Router nos permite crear rutas
const pool = require('../database/db');  // Conexión a la base de datos
const authMiddleware = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinary');

// La función recibe el pool como parámetro
const createProductRoutes = (pool) => {
    const router = express.Router();

    // Crear un producto
    router.post('/', authMiddleware, upload.single('imagen'), async (req, res) => {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const { titulo, descripcion, precio, categoria, tipoventa, fechaFin } = req.body;
            const userId = req.user.id;
            const imagen = req.file ? req.file.path : null;

            const productResult = await client.query(
                'INSERT INTO productos (titulo, descripcion, precio, categoria, tipo_venta, imagen, usuario_id, estado) VALUES ($1, $2, $3, $4, $5, COALESCE($6, null), $7, $8) RETURNING *',
                [titulo, descripcion, precio, categoria, tipoventa, imagen, userId, 'disponible']
            );

            if (tipoventa === 'subasta' && fechaFin) {
                const fechaFinTimestamp = new Date(fechaFin).toISOString();
                
                const subastaResult = await client.query(
                    'INSERT INTO subasta (producto_id, precio_inicial, precio_actual, fecha_inicio, fecha_fin) VALUES ($1, $2, $2, CURRENT_TIMESTAMP, $3) RETURNING *',
                    [productResult.rows[0].id, precio, fechaFinTimestamp]
                );
                await client.query(
                    'UPDATE productos SET fecha_fin = $1 WHERE id = $2',
                    [fechaFinTimestamp, productResult.rows[0].id]
                );
            }

            await client.query('COMMIT');
            res.status(201).json(productResult.rows[0]);
        } catch (error) {
            await client.query('ROLLBACK');
            console.error('Error al crear producto:', error);
            res.status(500).json({ 
                error: 'Error al crear producto',
                ...(process.env.NODE_ENV !== 'production' && { details: error.message })
            });
        } finally {
            client.release();
        }
    });

    // Obtener todos los productos
    router.get('/', async (req, res) => {
        try {
            const result = await pool.query('SELECT * FROM productos WHERE estado = $1', ['disponible']);
            res.json(result.rows);
        } catch (error) {
            console.error('Error al obtener productos:', error);
            res.status(500).json({ 
                error: 'Error al obtener productos',
                ...(process.env.NODE_ENV !== 'production' && { details: error.message })
            });
        }
    });

    // Obtener un producto por ID
    router.get('/:id', async (req, res) => {
        try {
            const { id } = req.params;
            // Verificamos que el ID sea un número
            if (isNaN(Number(id))) {
                return res.status(400).json({ error: 'ID de producto inválido' });
            }

            const result = await pool.query('SELECT * FROM productos WHERE id = $1', [id]);
            
            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Producto no encontrado' });
            }

            const product = result.rows[0];
            
            if (product.estado === 'vendido') {
                return res.status(410).json({ 
                    error: 'Este producto ya ha sido vendido',
                    product: {
                        id: product.id,
                        titulo: product.titulo,
                        estado: product.estado
                    }
                });
            }
            
            res.json(product);
        } catch (error) {
            console.error('Error al obtener producto por ID:', error);
            res.status(500).json({ 
                error: 'Error al obtener producto',
                ...(process.env.NODE_ENV !== 'production' && { details: error.message })
            });
        }
    });

    // Eliminar un producto por ID
    router.delete('/:id', async (req, res) => {
        try {
            const { id } = req.params;
            // Verificamos que el ID sea un número
            if (isNaN(Number(id))) {
                return res.status(400).json({ error: 'ID de producto inválido' });
            }
            const checkResult = await pool.query('SELECT * FROM productos WHERE id = $1', [id]);
            if (checkResult.rows.length === 0) {
                return res.status(404).json({ error: 'Producto no encontrado' });
            }
            await pool.query('DELETE FROM productos WHERE id = $1', [id]);
            res.json({ message: 'Producto eliminado exitosamente' });
        } catch (error) {
            console.error('Error al eliminar producto:', error);
            res.status(500).json({ 
                error: 'Error al eliminar producto',
                ...(process.env.NODE_ENV !== 'production' && { details: error.message })
            });
        }
    });

    // Obtener productos en los que el usuario ha pujado
    router.get('/user/:userId/bidding', authMiddleware, async (req, res) => {
        try {
            const { userId } = req.params;
            const result = await pool.query(`
                SELECT DISTINCT 
                    p.*,
                    s.fecha_fin as subasta_fecha_fin,
                    s.precio_actual as subasta_precio_actual,
                    MAX(pu.precio) as mi_puja_maxima,
                    COUNT(pu.id) as total_pujas_usuario
                FROM productos p
                JOIN subasta s ON p.id = s.producto_id
                JOIN puja pu ON s.id = pu.subasta_id
                WHERE pu.usuario_id = $1 
                AND s.fecha_fin > CURRENT_TIMESTAMP
                AND p.estado = 'disponible'
                GROUP BY p.id, s.fecha_fin, s.precio_actual
                ORDER BY s.fecha_fin ASC
            `, [userId]);
            res.json(result.rows);
        } catch (error) {
            console.error('Error al obtener productos donde puja el usuario:', error);
            res.status(500).json({ 
                error: 'Error al obtener productos donde puja el usuario',
                ...(process.env.NODE_ENV !== 'production' && { details: error.message })
            });
        }
    });

    // Obtener productos por usuario
    router.get('/user/:userId', async (req, res) => {
        try {
            const { userId } = req.params;
            const result = await pool.query(
                'SELECT * FROM productos WHERE usuario_id = $1 ORDER BY fecha_publicacion DESC',
                [userId]
            );
            
            res.json(result.rows);
        } catch (error) {
            console.error('Error al obtener productos del usuario:', error);
            res.status(500).json({ 
                error: 'Error al obtener productos del usuario',
                ...(process.env.NODE_ENV !== 'production' && { details: error.message })
            });
        }
    });

    // Comprar producto
    router.post('/:id/buy', authMiddleware, async (req, res) => {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const { id } = req.params;
            const userId = req.user.id;
            const { paymentDetails } = req.body;

            const productResult = await client.query(
                'SELECT * FROM productos WHERE id = $1',
                [id]
            );

            if (productResult.rows.length === 0) {
                await client.query('ROLLBACK');
                return res.status(404).json({ message: 'Producto no encontrado' });
            }

            if (productResult.rows[0].tipo_venta !== 'directa') {
                await client.query('ROLLBACK');
                return res.status(400).json({ message: 'Este producto no está disponible para compra directa' });
            }

            if (productResult.rows[0].estado !== 'disponible') {
                await client.query('ROLLBACK');
                return res.status(400).json({ message: 'Este producto ya no está disponible' });
            }
            if (productResult.rows[0].usuario_id === userId) {
                await client.query('ROLLBACK');
                return res.status(400).json({ message: 'No puedes comprar tu propio producto' });
            }
            if (!paymentDetails) {
                await client.query('ROLLBACK');
                return res.status(400).json({ message: 'Detalles del pago no proporcionados' });
            }
            const fechaPago = new Date(paymentDetails.create_time);

            const pagoResult = await client.query(
                'INSERT INTO pago (usuario_id, producto_id, precio, fecha_pago, estado, detalles_pago) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
                [userId, id, productResult.rows[0].precio, fechaPago, 'confirmado', JSON.stringify(paymentDetails)]
            );

            // Actualizar estado del producto
            const updateResult = await client.query(
                'UPDATE productos SET estado = $1 WHERE id = $2 RETURNING *',
                ['vendido', id]
            );

            await client.query('COMMIT');
            res.json({ 
                message: 'Compra realizada con éxito',
                payment: pagoResult.rows[0],
                product: updateResult.rows[0]
            });
        } catch (error) {
            await client.query('ROLLBACK');
            console.error('Error detallado en la compra:', error);
            res.status(500).json({ 
                message: 'Error al procesar la compra',
                ...(process.env.NODE_ENV !== 'production' && { 
                    error: error.message,
                    stack: error.stack 
                })
            });
        } finally {
            client.release();
        }
    });

    // Pujar en subasta
    router.post('/:id/bid', authMiddleware, async (req, res) => {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const { id } = req.params; // id del producto
            const { amount, paymentDetails } = req.body;
            const userId = req.user.id;

            // Verificar que el monto es válido
            if (!amount || isNaN(amount) || amount <= 0) {
                await client.query('ROLLBACK');
                return res.status(400).json({ message: 'La cantidad de la puja debe ser un número positivo' });
            }

            // Verificar que tenemos los detalles del pago
            if (!paymentDetails) {
                await client.query('ROLLBACK');
                return res.status(400).json({ message: 'Detalles del pago no proporcionados' });
            }

            // Verificar que el producto existe
            const productResult = await client.query(
                'SELECT * FROM productos WHERE id = $1',
                [id]
            );

            if (productResult.rows.length === 0) {
                await client.query('ROLLBACK');
                return res.status(404).json({ message: 'Producto no encontrado' });
            }

            const subastaResult = await client.query(
                'SELECT * FROM subasta WHERE producto_id = $1',
                [id]
            );
            
            let subastaActiva = null;
            if (subastaResult.rows.length > 0) {
                const subasta = subastaResult.rows[0];
                const fechaFin = new Date(subasta.fecha_fin);
                const fechaActual = new Date();
                
                if (fechaFin > fechaActual) {
                    subastaActiva = subasta;
                }
            }

            if (!subastaActiva) {
                if (subastaResult.rows.length > 0) {

                    const subastaFinalizada = subastaResult.rows[0];
                    await client.query('ROLLBACK');
                    return res.status(400).json({ 
                        message: 'La subasta ha finalizado - No se pueden hacer más pujas',
                        fechaFin: subastaFinalizada.fecha_fin,
                        fechaActual: new Date().toISOString()
                    });
                } else {
                    const product = productResult.rows[0];
                    
                    if (product.tipo_venta === 'subasta' && product.fecha_fin) {
                        const fechaFinProducto = new Date(product.fecha_fin);
                        const fechaActual = new Date();
                        
                        if (fechaFinProducto <= fechaActual) {
                            await client.query('ROLLBACK');
                            return res.status(400).json({ 
                                message: 'La subasta ha finalizado (según producto)',
                                fechaFin: product.fecha_fin,
                                fechaActual: new Date()
                            });
                        }
                        
                        const subastaCreada = await client.query(
                            'INSERT INTO subasta (producto_id, precio_inicial, precio_actual, fecha_inicio, fecha_fin) VALUES ($1, $2, $2, CURRENT_TIMESTAMP, $3) RETURNING *',
                            [id, product.precio, product.fecha_fin]
                        );
                        
                        // Asignar la subasta recién creada
                        subastaActiva = subastaCreada.rows[0];
                    } else {
                        await client.query('ROLLBACK');
                        return res.status(400).json({ 
                            message: 'Este producto no es una subasta válida'
                        });
                    }
                }
            }

            // Verificar si el usuario no es el vendedor
            if (productResult.rows[0].usuario_id === userId) {
                await client.query('ROLLBACK');
                return res.status(400).json({ message: 'No puedes pujar en tu propia subasta' });
            }

            // Verificar si la puja es mayor que la actual
            const currentBidResult = await client.query(
                'SELECT precio FROM puja WHERE subasta_id = $1 ORDER BY precio DESC LIMIT 1',
                [subastaActiva.id]
            );
            const currentBid = currentBidResult.rows[0]?.precio || subastaActiva.precio_inicial;

            if (amount <= currentBid) {
                await client.query('ROLLBACK');
                return res.status(400).json({ 
                    message: 'La puja debe ser mayor que la actual',
                    currentBid: currentBid,
                    minimumBid: Math.floor((currentBid * 1.05) * 100) / 100 // 5% más que la puja actual
                });
            }

            const fechaPago = new Date(paymentDetails.create_time || new Date());

            const pujaResult = await client.query(
                'INSERT INTO puja (subasta_id, usuario_id, precio, fecha) VALUES ($1, $2, $3, $4) RETURNING *',
                [subastaActiva.id, userId, amount, fechaPago]
            );

            await client.query(
                'UPDATE subasta SET precio_actual = $1 WHERE id = $2',
                [amount, subastaActiva.id]
            );

            await client.query(
                'UPDATE productos SET precio = $1 WHERE id = $2',
                [amount, id]
            );

            await client.query('COMMIT');
            res.json({ 
                message: 'Puja realizada con éxito',
                bid: pujaResult.rows[0],
                currentPrice: amount,
                paymentConfirmed: true
            });
        } catch (error) {
            await client.query('ROLLBACK');
            console.error('Error en la puja:', error);
            res.status(500).json({ 
                message: 'Error al procesar la puja',
                ...(process.env.NODE_ENV !== 'production' && { error: error.message })
            });
        } finally {
            client.release();
        }
    });

    return router;
};

module.exports = createProductRoutes; 