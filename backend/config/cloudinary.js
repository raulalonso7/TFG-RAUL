const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Configuración de Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configuración del almacenamiento
const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'productos', 
        allowed_formats: ['jpg', 'jpeg', 'png', 'gif'], 
        transformation: [{ width: 1000, height: 1000, crop: 'limit' }]
    }
});

// Configuración de multer
const upload = multer({ storage: storage });

module.exports = {
    cloudinary,
    upload
}; 