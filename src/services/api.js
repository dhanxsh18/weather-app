import axios from 'axios';
const BASE = import.meta.env.VITE_API_BASE || 'https://cloud-matrix.onrender.com';

export const API = axios.create({
  baseURL: BASE
});

export const authHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};
