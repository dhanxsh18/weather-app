import axios from 'axios';
const BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';

export const API = axios.create({
  baseURL: BASE
});

export const authHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};
