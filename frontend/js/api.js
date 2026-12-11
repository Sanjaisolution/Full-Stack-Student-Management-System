/**
 * API configuration and shared HTTP helper.
 *
 * Change API_BASE_URL if your backend runs on a different host/port.
 */
const API_BASE_URL = window.SMS_API_BASE_URL || 'http://localhost:8080/api';

/**
 * Generic API request wrapper using Fetch.
 * @param {string} path - API path (e.g. '/students')
 * @param {object} options - fetch options
 * @returns {Promise<any>} parsed JSON response
 */
async function apiRequest(path, options = {}) {
    const url = `${API_BASE_URL}${path}`;

    const defaultHeaders = {
        'Accept': 'application/json'
    };

    // Only set Content-Type when there is a JSON body.
    if (options.body) {
        defaultHeaders['Content-Type'] = 'application/json';
    }

    const config = {
        ...options,
        headers: {
            ...defaultHeaders,
            ...(options.headers || {})
        }
    };

    let response;
    try {
        response = await fetch(url, config);
    } catch (networkError) {
        // Network failure (backend down, CORS blocked, no connection, etc.)
        throw new Error('Unable to connect to the server. Please make sure the backend is running on ' + API_BASE_URL.replace('/api', '') + '.');
    }

    let payload = null;
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
        try {
            payload = await response.json();
        } catch (parseError) {
            payload = null;
        }
    } else {
        // Fallback for non-JSON responses
        const text = await response.text().catch(() => '');
        payload = text ? { message: text } : null;
    }

    if (!response.ok) {
        const message =
            (payload && (payload.message || payload.error)) ||
            `Request failed with status ${response.status}.`;
        const error = new Error(message);
        error.status = response.status;
        error.payload = payload;
        throw error;
    }

    return payload;
}

const api = {
    get(path) {
        return apiRequest(path, { method: 'GET' });
    },
    post(path, body) {
        return apiRequest(path, { method: 'POST', body: JSON.stringify(body) });
    },
    put(path, body) {
        return apiRequest(path, { method: 'PUT', body: JSON.stringify(body) });
    },
    delete(path) {
        return apiRequest(path, { method: 'DELETE' });
    }
};
