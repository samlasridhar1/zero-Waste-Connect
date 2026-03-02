// api.js

const API_BASE_URL = window.location.origin.includes('localhost:5001') ? '/api' : 'http://localhost:5001/api';

const apiFetch = async (endpoint, options = {}) => {
    const token = localStorage.getItem('token');

    const defaultHeaders = {
        'Content-Type': 'application/json',
    };

    if (token) {
        defaultHeaders['Authorization'] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers: {
                ...defaultHeaders,
                ...options.headers,
            },
        });

        let data;
        const contentType = response.headers.get('content-type');

        if (contentType && contentType.includes('application/json')) {
            try {
                data = await response.json();
            } catch (jsonError) {
                console.error('JSON Parsing Error:', jsonError);
                throw new Error('Server returned an invalid response format (not valid JSON).');
            }
        } else {
            // Handle non-JSON responses (like 404 HTML pages or empty responses)
            const textData = await response.text();
            console.warn('Non-JSON response received:', textData);
            throw new Error(`Server error: ${response.status} ${response.statusText}`);
        }

        if (!response.ok) {
            throw new Error(data.message || `Error ${response.status}: ${response.statusText}`);
        }

        return data;
    } catch (error) {
        if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
            throw new Error('Unable to connect to the server. Please ensure the backend is running at http://localhost:5001');
        }
        throw error;
    }
};

// --- Auth APIs ---
const registerUser = (userData) => apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(userData) });
const loginUser = (credentials) => apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(credentials) });
const getMe = () => apiFetch('/auth/me');

// --- Food APIs ---
const createFoodPost = (postData) => apiFetch('/food', { method: 'POST', body: JSON.stringify(postData) });
const getFoodPosts = (queryParams = '') => apiFetch(`/food${queryParams}`);
const getFoodPostById = (id) => apiFetch(`/food/${id}`);
const updateFoodPost = (id, updateData) => apiFetch(`/food/${id}`, { method: 'PUT', body: JSON.stringify(updateData) });
const deleteFoodPost = (id) => apiFetch(`/food/${id}`, { method: 'DELETE' });
const getMyFoodPosts = () => apiFetch('/food/my');

// --- Request APIs ---
const createRequest = (requestData) => apiFetch('/requests', { method: 'POST', body: JSON.stringify(requestData) });
const getMyRequests = () => apiFetch('/requests/my');
const getPendingRequests = () => apiFetch('/requests/pending');
const updateRequestStatus = (id, statusData) => apiFetch(`/requests/${id}/status`, { method: 'PUT', body: JSON.stringify(statusData) });

// --- Ratings APIs ---
const createRating = (ratingData) => apiFetch('/ratings', { method: 'POST', body: JSON.stringify(ratingData) });
const getUserRatings = (userId) => apiFetch(`/ratings/user/${userId}`);

// --- Notifications APIs ---
const getNotifications = () => apiFetch('/notifications');
const markNotificationRead = (id) => apiFetch(`/notifications/${id}/read`, { method: 'PUT' });

export {
    apiFetch,
    registerUser,
    loginUser,
    getMe,
    createFoodPost,
    getFoodPosts,
    getFoodPostById,
    updateFoodPost,
    deleteFoodPost,
    getMyFoodPosts,
    createRequest,
    getMyRequests,
    getPendingRequests,
    updateRequestStatus,
    createRating,
    getUserRatings,
    getNotifications,
    markNotificationRead
};
