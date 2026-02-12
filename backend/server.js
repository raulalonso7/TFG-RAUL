require("dotenv").config({ path: "./.env" });
const express = require('express');
const cors = require('cors');
const { pool, connectDB } = require('./database/db');
const productRoutes = require('./routes/productRoutes');
const searchRoutes = require('./routes/searchRoutes');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const likesRouter = require('./routes/likes');

// Solo mostrar variables de entorno en desarrollo
if (process.env.NODE_ENV !== 'production') {
    console.log("Variables de entorno cargadas:");
    console.log("DB_HOST:", process.env.DB_HOST || 'no definido');
    console.log("DB_USER:", process.env.DB_USER || 'no definido');
    console.log("DB_NAME:", process.env.DB_NAME || 'no definido');
    console.log("DB_PORT:", process.env.DB_PORT || 'no definido');
    console.log("PORT:", process.env.PORT || '5000');
}

// Verificar que todas las variables necesarias estén definidas
const requiredEnvVars = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME', 'DB_PORT', 'JWT_SECRET'];
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
    console.error('Error: Faltan las siguientes variables de entorno:', missingVars);
    process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware CORS - Configuración para desarrollo y producción
const allowedOrigins = process.env.NODE_ENV === 'production' 
  ? [
      process.env.FRONTEND_URL || 'https://tfg-daw-ezy2.onrender.com',
      'https://tfg-daw-ezy2.onrender.com'
    ]
  : [
      'http://localhost:5173',
      'http://localhost:3000',
      'http://localhost:5174',
      'http://localhost:5175'
    ];

app.use(cors({
  origin: function (origin, callback) {
    // Permitir requests sin origin solo en desarrollo
    if (!origin) {
      return callback(null, process.env.NODE_ENV !== 'production');
    }
    
    if (process.env.NODE_ENV === 'production') {
      // En producción, solo permitir orígenes específicos
      if (allowedOrigins.some(allowed => origin.includes(allowed) || origin === allowed)) {
        callback(null, true);
      } else {
        callback(new Error('No permitido por CORS'));
      }
    } else {
      // En desarrollo, permitir todos los orígenes locales
      callback(null, true);
    }
  },
  credentials: true
})); 
  app.use(express.json());
  
// Conectar a la base de datos y luego iniciar el servidor
console.log('Intentando conectar a la base de datos...');

connectDB()
    .then(() => {
        console.log('Conexion a la base de datos establecida');
        
        // Verificar el estado del pool
        if (!pool) {
            throw new Error('El pool de conexión no está disponible');
        }

        // Rutas
        app.use('/api/products', productRoutes(pool));
        app.use('/api/search', searchRoutes(pool));
        app.use('/api/auth', authRoutes);
        app.use('/api/admin', adminRoutes);
        app.use('/api/likes', likesRouter(pool));

        // Iniciar servidor
        app.listen(PORT, () => {
            console.log(`Servidor corriendo en puerto ${PORT}`);
        });
    })
    .catch((err) => {
        console.error("Error al iniciar la aplicacion:", err);
        process.exit(1);
    }); 