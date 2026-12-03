import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "https://innerglow-api.onrender.com",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("innerglow_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) sessionStorage.removeItem("innerglow_token");
    return Promise.reject(error);
  },
);

export type User = { id: string; email: string; full_name?: string | null; created_at?: string };
export type ChatResponse = {
  status: string;
  reply?: string;
  message?: string;
  emotion?: string;
  confidence_score?: number;
  recommendation?: string;
  crisis_detected?: boolean;
  timestamp?: string;
};

export const authApi = {
  signup: (payload: { email: string; password: string; full_name?: string }) => api.post<User>("/api/auth/signup", payload),
  login: (payload: { email: string; password: string }) => api.post<{ access_token: string }>("/api/auth/login", payload),
  me: () => api.get<User>("/api/auth/me"),
};

export const wellnessApi = {
  chat: (message: string, history: { role: string; content: string }[]) => api.post<ChatResponse>("/api/chat", { message, history }),
  logMood: (payload: { mood: string; emoji?: string; note?: string; user_id?: string }) => api.post("/api/mood-log", payload),
  moods: (userId?: string) => api.get<{ items: Array<{ mood: string; emoji?: string; note?: string; created_at: string }> }>("/api/mood-log", { params: { user_id: userId, limit: 100 } }),
  journal: (content: string, userId?: string) => api.post("/api/journal", { content, user_id: userId }),
  recommendations: (userId: string) => api.get("/api/recommendations/personalized", { params: { user_id: userId } }),
};
