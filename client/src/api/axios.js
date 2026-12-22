import axios from "axios";

// ლოკალურად: http://localhost:5000/api
// დეპლოიზე (Vercel): VITE_API_URL ცვლადიდან წამოვა
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// ყოველ მოთხოვნას ავტომატურად ვამატებთ ტოკენს, თუ ის შენახულია
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;