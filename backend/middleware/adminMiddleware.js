const jwt = require('jsonwebtoken');
const { pool } = require('../database/db');

const adminMiddleware = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        
        if (!token) {
            return res.status(401).json({ message: 'Token no proporcionado' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Verificar que el usuario existe y tiene rol de administrador
        const result = await pool.query(
            'SELECT id, nombre, email, rol FROM usuario WHERE id = $1',
            [decoded.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Usuario no encontrado' });
        }

        const user = result.rows[0];
        
        if (user.rol !== 'admin') {
            return res.status(403).json({ message: 'Acceso denegado. Se requieren permisos de administrador.' });
        }

        req.user = user;
        next();
    } catch (error) {
        console.error('Error en middleware de administrador:', error);
        res.status(401).json({ message: 'Token inválido' });
    }
};

module.exports = adminMiddleware; 