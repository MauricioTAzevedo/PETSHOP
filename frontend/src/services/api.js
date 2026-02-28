import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3002';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor para adicionar token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('petcare_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para tratar erros
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('petcare_token');
      localStorage.removeItem('petcare_user');
    }
    return Promise.reject(error);
  }
);

// ==================== CONSULTAS ====================
export const getConsultations = () => api.get('/api/consultations');
export const getConsultationById = (id) => api.get(`/api/consultations/${id}`);

// ==================== AGENDAMENTOS ====================
export const createAppointment = (data) => api.post('/api/appointments', data);
export const getAppointments = (params) => api.get('/api/appointments', { params });
export const getAppointmentById = (id) => api.get(`/api/appointments/${id}`);
export const updateAppointment = (id, data) => api.put(`/api/appointments/${id}`, data);
export const cancelAppointment = (id) => api.delete(`/api/appointments/${id}`);

// ==================== HORARIOS ====================
export const getAvailableSlots = (date, consultationId) => api.get('/api/slots', { params: { date, consultationId } });

// ==================== PAGAMENTOS ====================
export const processPayment = (data) => api.post('/api/payments', data);
export const getPayments = () => api.get('/api/payments');

// ==================== AUTH ====================
export const login = (credentials) => api.post('/api/auth/login', credentials);
export const register = (data) => api.post('/api/auth/register', data);
export const verifyToken = () => api.get('/api/auth/verify');

// ==================== DASHBOARD ====================
export const getDashboardStats = () => api.get('/api/dashboard/stats');

// ==================== PRONTUARIOS ====================
export const addMedicalRecord = (appointmentId, data) => api.post(`/api/medical-records/${appointmentId}`, data);
export const getMedicalRecords = (params) => api.get('/api/medical-records', { params });
export const getMedicalRecordById = (id) => api.get(`/api/medical-records/${id}`);

export default api;
