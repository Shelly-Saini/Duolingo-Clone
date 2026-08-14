import {
  Course,
  CoursePath,
  Lesson,
  SubmitAnswerRequest,
  SubmitAnswerResponse,
  CompleteLessonRequest,
  CompleteLessonResponse,
  UserProfile,
  LeaderboardUser,
  Achievement,
  HeartRefillResponse,
  AuthUser,
  RegisterPayload,
  LoginPayload,
} from "../types/api";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

async function fetchJson<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    let errorDetail = response.statusText;
    try {
      const errJson = await response.json();
      if (errJson && errJson.detail) {
        errorDetail = typeof errJson.detail === "string" ? errJson.detail : JSON.stringify(errJson.detail);
      }
    } catch {
      // Ignore JSON parse failure for non-JSON error bodies
    }
    const error = new Error(`API Error ${response.status}: ${errorDetail}`);
    (error as any).status = response.status;
    (error as any).detail = errorDetail;
    throw error;
  }

  return response.json();
}

export const api = {
  // Authentication Endpoints
  register: (payload: RegisterPayload): Promise<AuthUser> =>
    fetchJson<AuthUser>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload: LoginPayload): Promise<AuthUser> =>
    fetchJson<AuthUser>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  logout: (): Promise<{ message: string }> =>
    fetchJson<{ message: string }>("/api/auth/logout", {
      method: "POST",
    }),

  getMe: (): Promise<AuthUser> =>
    fetchJson<AuthUser>("/api/auth/me"),

  // Courses & Learning Path
  getCourses: (): Promise<Course[]> => fetchJson<Course[]>("/api/courses"),
  
  getCoursePath: (courseCode: string = "KO-BEGINNER"): Promise<CoursePath> =>
    fetchJson<CoursePath>(`/api/courses/${courseCode}/path`),

  // Lessons & Exercises
  getLesson: (lessonId: number): Promise<Lesson> =>
    fetchJson<Lesson>(`/api/lessons/${lessonId}`),

  submitAnswer: (lessonId: number, payload: SubmitAnswerRequest): Promise<SubmitAnswerResponse> =>
    fetchJson<SubmitAnswerResponse>(`/api/lessons/${lessonId}/submit`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  completeLesson: (lessonId: number, payload: CompleteLessonRequest): Promise<CompleteLessonResponse> =>
    fetchJson<CompleteLessonResponse>(`/api/lessons/${lessonId}/complete`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // User Profile & Gamification
  getDemoUserProgress: (): Promise<UserProfile> =>
    fetchJson<UserProfile>("/api/users/me/progress"),

  getUserProgress: (userId: string | number): Promise<UserProfile> =>
    fetchJson<UserProfile>(`/api/users/${userId}/progress`),

  refillHearts: (): Promise<HeartRefillResponse> =>
    fetchJson<HeartRefillResponse>("/api/users/me/hearts/refill", {
      method: "POST",
    }),

  // Leaderboard & Achievements
  getLeaderboard: (): Promise<LeaderboardUser[]> =>
    fetchJson<LeaderboardUser[]>("/api/leaderboard"),

  getAchievements: (): Promise<Achievement[]> =>
    fetchJson<Achievement[]>("/api/achievements"),
};
