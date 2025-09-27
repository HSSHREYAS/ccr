// This file connects the React frontend to the Node.js backend APIs
// Import axios for API requests
import axios from 'axios';

// Base URL for API requests
const API_URL = process.env.NODE_ENV === 'production' 
  ? '/api' 
  : 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle token expiration
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response && error.response.status === 401) {
      // Clear local storage and redirect to login if token is invalid/expired
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },
  
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },
  
  getProfile: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
  
  updateProfile: async (userData) => {
    const response = await api.put('/auth/me', userData);
    return response.data;
  }
};

// Farms API calls
export const farmsAPI = {
  getAllFarms: async () => {
    const response = await api.get('/farms');
    return response.data;
  },
  
  getFarmById: async (id) => {
    const response = await api.get(`/farms/${id}`);
    return response.data;
  },
  
  createFarm: async (farmData) => {
    const response = await api.post('/farms', farmData);
    return response.data;
  },
  
  updateFarm: async (id, farmData) => {
    const response = await api.put(`/farms/${id}`, farmData);
    return response.data;
  },
  
  deleteFarm: async (id) => {
    const response = await api.delete(`/farms/${id}`);
    return response.data;
  },
  
  getEnvironmentalData: async (id) => {
    const response = await api.get(`/farms/${id}/environment`);
    return response.data;
  }
};

// Predictions API calls
export const predictionsAPI = {
  getAllPredictions: async () => {
    const response = await api.get('/predictions');
    return response.data;
  },
  
  getPredictionById: async (id) => {
    const response = await api.get(`/predictions/${id}`);
    return response.data;
  },
  
  createPrediction: async (predictionData) => {
    const response = await api.post('/predictions', predictionData);
    return response.data;
  },
  
  updatePrediction: async (id, predictionData) => {
    const response = await api.put(`/predictions/${id}`, predictionData);
    return response.data;
  },
  
  deletePrediction: async (id) => {
    const response = await api.delete(`/predictions/${id}`);
    return response.data;
  }
};

// Crops API calls
export const cropsAPI = {
  getAllCrops: async () => {
    const response = await api.get('/crops');
    return response.data;
  },
  
  getCropById: async (idOrName) => {
    const response = await api.get(`/crops/${idOrName}`);
    return response.data;
  },
  
  getCropsBySeason: async (season) => {
    const response = await api.get(`/crops/season/${season}`);
    return response.data;
  }
};

// Environmental data API calls
export const environmentAPI = {
  getEnvironmentalData: async (location) => {
    const response = await api.get(`/environment/${encodeURIComponent(location)}`);
    return response.data;
  },
  
  getWeatherByCoordinates: async (lat, lng) => {
    const response = await api.get(`/environment/weather/coordinates?lat=${lat}&lng=${lng}`);
    return response.data;
  },
  
  getSoilData: async (state, district) => {
    let url = `/environment/soil/region?state=${encodeURIComponent(state)}`;
    if (district) {
      url += `&district=${encodeURIComponent(district)}`;
    }
    const response = await api.get(url);
    return response.data;
  }
};

export default {
  auth: authAPI,
  farms: farmsAPI,
  predictions: predictionsAPI,
  crops: cropsAPI,
  environment: environmentAPI
};