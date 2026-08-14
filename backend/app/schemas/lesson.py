from typing import List, Optional, Any
from pydantic import BaseModel, ConfigDict

class ExerciseResponse(BaseModel):
    id: int
    type: str
    prompt: str
    content: Any  # Sanitized JSON content stripped of any hidden answer information
    order_index: int
    audio_url: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class LessonResponse(BaseModel):
    id: int
    title: str
    skill_id: int
    order_index: int
    xp_reward: int
    is_legendary: bool
    time_limit_seconds: Optional[int] = None
    exercises: List[ExerciseResponse]

    model_config = ConfigDict(from_attributes=True)


class SubmitAnswerRequest(BaseModel):
    exercise_id: int
    answer: Any  # String for MC/Translate/Fill/Type, or List[dict] for Match Pairs


class SubmitAnswerResponse(BaseModel):
    exercise_id: int
    correct: bool
    message: str
    correct_answer: Optional[str] = None
    hearts: int


class CompleteLessonRequest(BaseModel):
    answers: List[SubmitAnswerRequest]


class CompleteLessonResponse(BaseModel):
    success: bool
    lesson_id: int
    lesson_completed: bool
    xp_awarded: int
    total_xp: int
    daily_xp_earned: int
    daily_goal_reached: bool
    lessons_completed: int
    skill_completed: bool
    streak_count: int
    hearts: int
    new_achievements: List[str]
