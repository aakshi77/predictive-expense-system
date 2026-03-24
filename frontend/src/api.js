import axios from 'axios';

const api = axios.create({
    baseURL: '/api', // Will match Vite proxy in dev, and relative in prod
});

// Interceptor to add auth token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => Promise.reject(error));

export default api;
