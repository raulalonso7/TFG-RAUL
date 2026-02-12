import React, { useState } from 'react';
import '../assets/styles/SubirProducto.css';
import { API_BASE_URL } from '../config/api';

interface FormData {
    titulo: string;
    descripcion: string;
    precio: string;
    tipoventa: string;
    categoria: string;
    imagen: File | null;
    fechaFin: string;
}

const SubirProducto: React.FC = () => {
    const [formData, setFormData] = useState<FormData>({
        titulo: '',
        descripcion: '',
        precio: '',
        tipoventa: '',
        categoria: '',
        imagen: null,
        fechaFin: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        // Validación básica
        if (!formData.titulo || !formData.descripcion || !formData.precio || !formData.categoria) {
            alert('Por favor, completa todos los campos obligatorios');
            return;
        }

        // Si es una subasta, validar que tenga fecha
        if (formData.tipoventa === 'subasta' && !formData.fechaFin) {
            alert('Por favor, selecciona una fecha de fin para la subasta');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                alert('Debes iniciar sesión para subir un producto');
                return;
            }

            // Crear FormData para enviar la imagen
            const formDataToSend = new FormData();
            formDataToSend.append('titulo', formData.titulo);
            formDataToSend.append('descripcion', formData.descripcion);
            formDataToSend.append('precio', formData.precio);
            formDataToSend.append('categoria', formData.categoria);
            formDataToSend.append('tipoventa', formData.tipoventa);
            if (formData.fechaFin) {
                formDataToSend.append('fechaFin', formData.fechaFin);
            }
            if (formData.imagen) {
                formDataToSend.append('imagen', formData.imagen);
            }

            console.log('Enviando datos:', Object.fromEntries(formDataToSend));

            const response = await fetch(`${API_BASE_URL}/products`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formDataToSend
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Error al subir el producto');
            }

            alert('Producto subido correctamente');
            // Limpiar el formulario
            setFormData({
                titulo: '',
                descripcion: '',
                precio: '',
                tipoventa: '',
                categoria: '',
                imagen: null,
                fechaFin: ''
            });
        } catch (error) {
            console.error('Error:', error);
            alert(error instanceof Error ? error.message : 'Error al subir el producto');
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setFormData(prev => ({
                ...prev,
                imagen: file
            }));
        }
    };

    return (
        <div className="subir-producto-container">
            <h1>Subir Producto</h1>
            <form onSubmit={handleSubmit} className="producto-form">
                <div className="form-group">
                    <label htmlFor="titulo">Título del Producto</label>
                    <input
                        type="text"
                        id="titulo"
                        name="titulo"
                        value={formData.titulo}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="descripcion">Descripción</label>
                    <textarea
                        id="descripcion"
                        name="descripcion"
                        value={formData.descripcion}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="categoria">Categoría</label>
                    <select
                        id="categoria"
                        name="categoria"
                        value={formData.categoria}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Selecciona una categoría</option>
                        <option value="arte">Arte</option>
                        <option value="ropa">Ropa</option>
                        <option value="joyería">Joyería</option>
                        <option value="otros">Otros</option>
                        <option value="calzado">Calzado</option>
                    </select>
                </div>

                <div className="form-group">
                    <label htmlFor="precio">Precio (€)</label>
                    <input
                        type="number"
                        id="precio"
                        name="precio"
                        value={formData.precio}
                        onChange={handleChange}
                        required
                        min="0"
                        step="0.01"
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="tipoventa">Tipo de Venta</label>
                    <select name="tipoventa" 
                    id="tipoventa"
                    value={formData.tipoventa}
                    onChange={handleChange}
                    required >
                        <option value="">Selecciona un tipo de venta</option>
                        <option value="directa">Directa</option>
                        <option value="subasta">Subasta</option>
                    </select>
                </div>

                {formData.tipoventa === 'subasta' && (
                    <div className="form-group">
                        <label htmlFor="fechaFin">Fecha de Fin de Subasta</label>
                        <input
                            type="datetime-local"
                            id="fechaFin"
                            name="fechaFin"
                            value={formData.fechaFin}
                            onChange={handleChange}
                            required
                        />
                    </div>
                )}

                <div className="form-group">
                    <label htmlFor="imagen">Imagen del Producto (Opcional)</label>
                    <input
                        type="file"
                        id="imagen"
                        name="imagen"
                        accept="image/*"
                        onChange={handleImageChange}
                    />
                </div>

                <button type="submit" className="submit-button">Subir Producto</button>
            </form>
        </div>
    );
};

export default SubirProducto; 