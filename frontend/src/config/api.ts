export const API_BASE_URL =
    import.meta.env.VITE_API_URL ?? 
    (import.meta.env.DEV ? 'http://localhost:5000/api' : 'https://tfg-daw-backend-h0rr.onrender.com/api');


