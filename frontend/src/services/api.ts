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

export type User = { id: string; email: string; full_name?: string | null; created_at?: string; preferences?: Record<string, unknown> };
export type Mood = { id?: string; mood: string; score: number; note?: string | null; created_at: string; updated_at?: string };
export type JournalEntry = { id?: string; title?: string | null; content: string; created_at: string; updated_at?: string };
export type Activity = { id?: string; activity_type: string; duration_seconds: number; metadata?: Record<string, unknown>; created_at: string };
export type Goal = { id?: string; title: string; reason: string; duration_days: number; daily_action: string; progress: number; status: string; created_at: string; updated_at?: string };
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
  preferences: (preferences: Record<string, unknown>) => api.patch<User>("/api/auth/preferences", preferences),
  deleteAccount: () => api.delete("/api/auth/account"),
};

export const wellnessApi = {
  chat: (message: string, history: { role: string; content: string }[]) => api.post<ChatResponse>("/api/chat", { message, history }),
  logMood: (payload: { mood: string; emoji?: string; note?: string; user_id?: string }) => api.post("/api/mood-log", payload),
  moods: (userId?: string) => api.get<{ items: Array<{ mood: string; emoji?: string; note?: string; created_at: string }> }>("/api/mood-log", { params: { user_id: userId, limit: 100 } }),
  journal: (content: string, userId?: string) => api.post("/api/journal", { content, user_id: userId }),
  recommendations: (userId: string) => api.get("/api/recommendations/personalized", { params: { user_id: userId } }),
  moodEntries: (period?: string) => api.get<{ items: Mood[]; count: number }>("/api/mood-log", { params: { period, limit: 200 } }),
  createMood: (payload: { mood: string; score: number; note?: string }) => api.post<Mood>("/api/mood-log", payload),
  updateMood: (id: string, payload: { mood: string; score: number; note?: string }) => api.patch<Mood>(`/api/mood-log/${id}`, payload),
  deleteMood: (id: string) => api.delete(`/api/mood-log/${id}`),
  journalEntries: (search?: string) => api.get<{ items: JournalEntry[]; count: number }>("/api/journal/entries", { params: { search, limit: 200 } }),
  createJournal: (payload: { title?: string; content: string }) => api.post("/api/journal", payload),
  updateJournal: (id: string, payload: { title?: string; content: string }) => api.patch<JournalEntry>(`/api/journal/${id}`, payload),
  deleteJournal: (id: string) => api.delete(`/api/journal/${id}`),
  activities: () => api.get<{ items: Activity[]; count: number }>("/api/activities"),
  recordActivity: (payload: { activity_type: string; duration_seconds: number; metadata?: Record<string, unknown> }) => api.post<Activity>("/api/activities", payload),
  goals: () => api.get<{ items: Goal[]; count: number }>("/api/goals"),
  createGoal: (payload: { title: string; reason?: string; duration_days: number; daily_action?: string }) => api.post<Goal>("/api/goals", payload),
  updateGoal: (id: string, payload: { progress?: number; status?: string; title?: string; reason?: string; duration_days?: number; daily_action?: string }) => api.patch<Goal>(`/api/goals/${id}`, payload),
  deleteGoal: (id: string) => api.delete(`/api/goals/${id}`),
};
