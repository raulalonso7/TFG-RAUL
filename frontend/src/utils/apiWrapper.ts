import { API_BASE_URL } from '../config/api';

// Tiempo máximo de espera antes de considerar que el servidor está despertando (en ms)
const SERVER_WAKE_UP_THRESHOLD = 2000; // 2 segundos
const REQUEST_TIMEOUT = 30000; // 30 segundos máximo

interface FetchOptions extends RequestInit {
    timeout?: number;
    onServerWakeUp?: () => void;
}

/**
 * Wrapper para fetch que detecta cuando Render está despertando el servidor
 * y maneja timeouts apropiadamente
 */
export const apiFetch = async (
    url: string,
    options: FetchOptions = {}
): Promise<Response> => {
    const {
        timeout = REQUEST_TIMEOUT,
        onServerWakeUp,
        ...fetchOptions
    } = options;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    const startTime = Date.now();
    let serverWakeUpDetected = false;

    try {
        const response = await fetch(url, {
            ...fetchOptions,
            signal: controller.signal,
        });

        const elapsedTime = Date.now() - startTime;

        // Si la respuesta tarda más del threshold, probablemente el servidor estaba despertando
        if (elapsedTime > SERVER_WAKE_UP_THRESHOLD && onServerWakeUp && !serverWakeUpDetected) {
            serverWakeUpDetected = true;
            onServerWakeUp();
        }

        clearTimeout(timeoutId);
        return response;
    } catch (error: unknown) {
        clearTimeout(timeoutId);

        // Si es un error de timeout o conexión, probablemente el servidor está despertando
        const errorObj = error as Error;
        if (
            (errorObj.name === 'AbortError' || errorObj.message?.includes('timeout') || errorObj.message?.includes('Failed to fetch')) &&
            onServerWakeUp &&
            !serverWakeUpDetected
        ) {
            serverWakeUpDetected = true;
            onServerWakeUp();
        }

        throw error;
    }
};

/**
 * Función helper para hacer peticiones GET con manejo de loading
 */
export const apiGet = async (
    endpoint: string,
    onServerWakeUp?: () => void
): Promise<unknown> => {
    const response = await apiFetch(`${API_BASE_URL}${endpoint}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
        },
        onServerWakeUp,
    });

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
};

/**
 * Función helper para hacer peticiones POST con manejo de loading
 */
export const apiPost = async (
    endpoint: string,
    data: unknown,
    token?: string,
    onServerWakeUp?: () => void
): Promise<unknown> => {
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await apiFetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(data),
        onServerWakeUp,
    });

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
};

/**
 * Función helper para hacer peticiones DELETE con manejo de loading
 */
export const apiDelete = async (
    endpoint: string,
    token?: string,
    onServerWakeUp?: () => void
): Promise<unknown> => {
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await apiFetch(`${API_BASE_URL}${endpoint}`, {
        method: 'DELETE',
        headers,
        onServerWakeUp,
    });

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
};

