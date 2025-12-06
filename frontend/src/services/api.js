import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://localhost:5000/api',   // 🔥 direct backend URL
  withCredentials: true                   // send cookie-based JWT
});

// Optional: interceptors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // later: you can auto-logout here if you want
    }
    return Promise.reject(error);
  }
);
