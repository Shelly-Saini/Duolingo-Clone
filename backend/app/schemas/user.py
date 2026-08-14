from typing import List, Optional
from datetime import date, datetime
from pydantic import BaseModel, EmailStr, ConfigDict, Field

class RegisterRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=6)

class LoginRequest(BaseModel):
    username_or_email: str
    password: str

class AuthUserResponse(BaseModel):
    id: int
    username: str
    email: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class AchievementResponse(BaseModel):
    id: int
    code: str
    title: str
    description: str
    icon: str
    requirement_type: str
    requirement_value: int
    is_earned: bool = False
    earned_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class UserProfileResponse(BaseModel):
    id: int
    username: str
    xp: int
    streak_count: int
    hearts: int
    gems: int
    daily_xp_goal: int
    daily_xp_earned: int
    last_activity_date: Optional[date] = None
    completed_lessons: int
    completed_skills: int
    rank: int
    earned_achievements: List[AchievementResponse]

    model_config = ConfigDict(from_attributes=True)


class LeaderboardUserResponse(BaseModel):
    rank: int
    username: str
    xp: int
    streak_count: int

    model_config = ConfigDict(from_attributes=True)


class HeartRefillResponse(BaseModel):
    user_id: int
    username: str
    hearts: int
    max_hearts: int

    model_config = ConfigDict(from_attributes=True)
