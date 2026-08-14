from typing import List, Optional
from pydantic import BaseModel, ConfigDict

class CourseResponse(BaseModel):
    id: int
    code: str
    title: str
    description: Optional[str] = None
    flag_icon: Optional[str] = None
    is_active: bool

    model_config = ConfigDict(from_attributes=True)


class SkillPathResponse(BaseModel):
    id: int
    title: str
    icon: Optional[str] = None
    order_index: int
    total_lessons: int
    lessons_completed: int
    crown_level: int
    is_completed: bool
    is_legendary: bool
    status: str  # "COMPLETED", "IN_PROGRESS", "AVAILABLE", "LOCKED"
    progress_percentage: float

    model_config = ConfigDict(from_attributes=True)


class UnitPathResponse(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    order_index: int
    color: Optional[str] = "#58cc02"
    skills: List[SkillPathResponse]

    model_config = ConfigDict(from_attributes=True)


class CoursePathResponse(BaseModel):
    id: int
    code: str
    title: str
    description: Optional[str] = None
    flag_icon: Optional[str] = None
    units: List[UnitPathResponse]

    model_config = ConfigDict(from_attributes=True)
