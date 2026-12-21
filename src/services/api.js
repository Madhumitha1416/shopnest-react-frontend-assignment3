import axios from 'axios';
import {
  normalizeAuth,
  normalizeOrder,
  normalizeProductList,
  normalizeSingleProduct,
  toList,
} from './normalize';

export const TOKEN_KEY = 'shopnest_token';
export const UNAUTHORIZED_EVENT = 'shopnest:unauthorized';

const baseURL = (
  import.meta.env.VITE_API_URL || 'https://shopnest-full-backend-assignment4.onrender.com'
).replace(/\/+$/, '');

// Centralised Axios instance. Long timeout because free Render servers sleep when idle.
const api = axios.create({
  baseURL,
  timeout: 45000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach the JWT (if any) to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the server rejects our token, tell the AuthContext to sign the user out.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    return Promise.reject(error);
  }
);

export async function fetchProducts() {
  const { data } = await api.get('/api/products');
  return normalizeProductList(data);
}

export async function fetchProduct(id) {
  const { data } = await api.get(`/api/products/${encodeURIComponent(id)}`);
  const product = normalizeSingleProduct(data);
  if (!product) throw new Error('This product could not be loaded.');
  return product;
}

export async function registerUser(payload) {
  const { data } = await api.post('/api/auth/register', payload);
  return normalizeAuth(data);
}

export async function loginUser(payload) {
  const { data } = await api.post('/api/auth/login', payload);
  return normalizeAuth(data);
}

// The exact order schema depends on the backend. This sends the common fields under
// the usual names; adjust here if your Assignment 4 order model differs.

export function buildOrderPayload(cartItems, shippingAddress, totals) {
  return {
    items: cartItems.map((item) => ({
      product: item.id,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
    })),
    shippingAddress: {
      address: shippingAddress.address,
      city: shippingAddress.city,
      postalCode: shippingAddress.postalCode,
      country: shippingAddress.country,
    },
    totalAmount: totals.total,
  };
}

export async function createOrder(payload) {
  const { data } = await api.post('/api/orders', payload);
  const raw = data?.order ?? data?.data ?? data;
  return normalizeOrder(raw);
}

export async function fetchMyOrders() {
  const { data } = await api.get('/api/orders/my');
  return toList(data, ['orders', 'data', 'items', 'results']).map(normalizeOrder).filter(Boolean);
}

export default api;
