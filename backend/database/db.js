require("dotenv").config({ path: "../.env" });
const { Pool } = require("pg");

// Configuración del pool
const pool = new Pool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    // Configuración SSL requerida para bases de datos remotas
    ssl: {
        rejectUnauthorized: false
    }
});

// Función para conectar a la base de datos
const connectDB = async () => {
    try {
        await pool.connect();
        console.log("Conectado a PostgreSQL");
        return pool; // Devolvemos el pool conectado
    } catch (error) {
        console.error("Error de conexión a PostgreSQL:", error);
        throw error;
    }
};


module.exports = { pool, connectDB };
