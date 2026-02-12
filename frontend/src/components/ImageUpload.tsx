import React, { useState, useRef } from 'react';
import { Image } from 'cloudinary-react';
import { cloudinaryConfig } from '../config/cloudinary';
import '../assets/styles/ImageUpload.css';

interface ImageUploadProps {
    onImageUpload: (imageUrl: string) => void;
    currentImage?: string;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ onImageUpload, currentImage }) => {
    const [imageUrl, setImageUrl] = useState<string>(currentImage || '');
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', cloudinaryConfig.uploadPreset);
        formData.append('cloud_name', cloudinaryConfig.cloudName);

        try {
            const response = await fetch(
                `https://api.cloudinary.com/v1_1/${cloudinaryConfig.cloudName}/image/upload`,
                {
                    method: 'POST',
                    body: formData,
                }
            );

            const data = await response.json();
            if (data.secure_url) {
                setImageUrl(data.secure_url);
                onImageUpload(data.secure_url);
            } else {
                console.error('Error en la respuesta de Cloudinary:', data);
            }
        } catch (error) {
            console.error('Error uploading image:', error);
        } finally {
            setIsUploading(false);
        }
    };

    const handleContainerClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="image-upload">
            {imageUrl ? (
                <div className="preview-container">
                    <Image
                        cloudName={cloudinaryConfig.cloudName}
                        publicId={imageUrl}
                        width="200"
                        crop="scale"
                    />
                    <button 
                        onClick={() => {
                            setImageUrl('');
                            onImageUpload('');
                        }}
                        className="remove-image"
                    >
                        Eliminar imagen
                    </button>
                </div>
            ) : (
                <div className="upload-container" onClick={handleContainerClick}>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="file-input"
                        disabled={isUploading}
                    />
                    <p>{isUploading ? 'Subiendo imagen...' : 'Haz clic para subir una imagen'}</p>
                </div>
            )}
        </div>
    );
};

export default ImageUpload; 