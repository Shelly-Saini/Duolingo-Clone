export interface AuthUser {
  id: number;
  username: string;
  email: string;
  created_at: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  username_or_email: string;
  password: string;
}

export interface Course {
  id: number;
  code: string;
  title: string;
  description?: string;
  flag_icon?: string;
  is_active: boolean;
}

export interface SkillPath {
  id: number;
  title: string;
  icon?: string;
  order_index: number;
  total_lessons: number;
  lessons_completed: number;
  crown_level: number;
  is_completed: boolean;
  is_legendary: boolean;
  status: "COMPLETED" | "IN_PROGRESS" | "AVAILABLE" | "LOCKED";
  progress_percentage: number;
}

export interface UnitPath {
  id: number;
  title: string;
  description?: string;
  order_index: number;
  color?: string;
  skills: SkillPath[];
}

export interface CoursePath {
  id: number;
  code: string;
  title: string;
  description?: string;
  flag_icon?: string;
  units: UnitPath[];
}

export interface Exercise {
  id: number;
  type: "multiple_choice" | "translate" | "match_pairs" | "fill_in_blank" | "type_answer";
  prompt: string;
  content: any; // Sanitized payload
  order_index: number;
  audio_url?: string;
}

export interface Lesson {
  id: number;
  title: string;
  skill_id: number;
  order_index: number;
  xp_reward: number;
  is_legendary: boolean;
  time_limit_seconds?: number;
  exercises: Exercise[];
}

export interface SubmitAnswerRequest {
  exercise_id: number;
  answer: any;
}

export interface SubmitAnswerResponse {
  exercise_id: number;
  correct: boolean;
  message: string;
  correct_answer?: string;
  hearts: number;
}

export interface CompleteLessonRequest {
  answers: SubmitAnswerRequest[];
}

export interface CompleteLessonResponse {
  success: boolean;
  lesson_id: number;
  lesson_completed: boolean;
  xp_awarded: number;
  total_xp: number;
  daily_xp_earned: number;
  daily_goal_reached: boolean;
  lessons_completed: number;
  skill_completed: boolean;
  streak_count: number;
  hearts: number;
  new_achievements: string[];
}

export interface Achievement {
  id: number;
  code: string;
  title: string;
  description: string;
  icon: string;
  requirement_type: string;
  requirement_value: number;
  is_earned: boolean;
  earned_at?: string;
}

export interface UserProfile {
  id: number;
  username: string;
  xp: number;
  streak_count: number;
  hearts: number;
  gems: number;
  daily_xp_goal: number;
  daily_xp_earned: number;
  last_activity_date?: string;
  completed_lessons: number;
  completed_skills: number;
  rank: number;
  earned_achievements: Achievement[];
}

export interface LeaderboardUser {
  rank: number;
  username: string;
  xp: number;
  streak_count: number;
}

export interface HeartRefillResponse {
  user_id: number;
  username: string;
  hearts: number;
  max_hearts: number;
}
