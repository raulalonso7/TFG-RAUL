declare module 'cloudinary-react' {
    export const Image: React.FC<{
        cloudName: string;
        publicId: string;
        width?: number | string;
        height?: number | string;
        crop?: string;
        gravity?: string;
        quality?: number | string;
        format?: string;
        fetchFormat?: string;
        secure?: boolean;
        className?: string;
        style?: React.CSSProperties;
    }>;
} 


/*Estructura que me pide cloudinary para subir imagenes */
