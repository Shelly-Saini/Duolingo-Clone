from typing import List, Dict
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app.models import Course, Unit, Skill, User, UserSkillProgress
from app.schemas.course import CourseResponse, CoursePathResponse, UnitPathResponse, SkillPathResponse
from app.routers.auth import get_current_user_optional
from app.constants import DEFAULT_LEARNER_USERNAME

router = APIRouter(
    prefix="/api/courses",
    tags=["Courses"],
)


def calculate_skill_status_and_progress(
    skill: Skill,
    progress_map: Dict[int, UserSkillProgress],
    all_skills_ordered: List[Skill]
) -> SkillPathResponse:
    """
    Calculates the dynamic status (COMPLETED, IN_PROGRESS, AVAILABLE, LOCKED)
    and progress percentage for a skill based on user progress and prerequisite order.
    """
    user_prog = progress_map.get(skill.id)
    
    lessons_completed = user_prog.lessons_completed if (user_prog and user_prog.lessons_completed is not None) else 0
    crown_level = user_prog.crown_level if (user_prog and user_prog.crown_level is not None) else 0
    is_completed = bool(user_prog.is_completed) if (user_prog and user_prog.is_completed is not None) else False
    is_legendary = bool(user_prog.is_legendary) if (user_prog and user_prog.is_legendary is not None) else False
    
    total_lessons = skill.total_lessons if (skill.total_lessons and skill.total_lessons > 0) else 1
    progress_percentage = round(min((lessons_completed / total_lessons) * 100.0, 100.0), 1)

    # 1. COMPLETED: Marked complete OR crown_level >= 1 OR lessons_completed >= total_lessons
    if is_completed or crown_level >= 1 or (user_prog and user_prog.lessons_completed >= skill.total_lessons):
        status_str = "COMPLETED"
        is_completed = True
        progress_percentage = 100.0
    # 2. IN_PROGRESS: Not completed, but lessons_completed > 0
    elif lessons_completed > 0:
        status_str = "IN_PROGRESS"
    else:
        # 3. AVAILABLE / LOCKED calculation based on preceding skill
        skill_index = next((i for i, s in enumerate(all_skills_ordered) if s.id == skill.id), None)
        
        if skill_index is None or skill_index == 0:
            status_str = "AVAILABLE"
        else:
            prev_skill = all_skills_ordered[skill_index - 1]
            prev_prog = progress_map.get(prev_skill.id)
            prev_is_completed = (
                bool(prev_prog.is_completed) or 
                (prev_prog.crown_level is not None and prev_prog.crown_level >= 1) or 
                (prev_prog.lessons_completed is not None and prev_prog.lessons_completed >= prev_skill.total_lessons)
            ) if prev_prog else False
            
            if prev_is_completed:
                status_str = "AVAILABLE"
            else:
                status_str = "LOCKED"

    return SkillPathResponse(
        id=skill.id,
        title=skill.title,
        icon=skill.icon,
        order_index=skill.order_index,
        total_lessons=skill.total_lessons,
        lessons_completed=lessons_completed,
        crown_level=crown_level,
        is_completed=is_completed,
        is_legendary=is_legendary,
        status=status_str,
        progress_percentage=progress_percentage,
    )


@router.get("", response_model=List[CourseResponse], summary="List Active Courses")
def list_courses(db: Session = Depends(get_db)):
    """
    Returns all active language courses sorted deterministically by ID.
    """
    courses = db.query(Course).filter(Course.is_active == True).order_by(Course.id.asc()).all()
    return courses


@router.get("/{code}/path", response_model=CoursePathResponse, summary="Get Learning Path for Course")
def get_course_path(code: str, request: Request, db: Session = Depends(get_db)):
    """
    Returns the complete structured learning path (Units -> Skills) for a given course code
    with dynamic lock/unlock state and progress percentages for the current learner.
    """
    # Fetch course with eager-loaded units and skills
    course = (
        db.query(Course)
        .options(
            joinedload(Course.units).joinedload(Unit.skills)
        )
        .filter(Course.code == code)
        .first()
    )

    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Course with code '{code}' not found"
        )

    learner = get_current_user_optional(request, db)
    if not learner:
        learner = db.query(User).filter(User.username == DEFAULT_LEARNER_USERNAME).first()
    
    progress_map: Dict[int, UserSkillProgress] = {}
    if learner:
        progresses = db.query(UserSkillProgress).filter(UserSkillProgress.user_id == learner.id).all()
        progress_map = {p.skill_id: p for p in progresses}

    # Flatten skills across all units in strict course progression order
    sorted_units = sorted(course.units, key=lambda u: u.order_index)
    all_skills_ordered: List[Skill] = []
    for unit in sorted_units:
        sorted_skills = sorted(unit.skills, key=lambda s: s.order_index)
        all_skills_ordered.extend(sorted_skills)

    # Build response structure
    unit_responses: List[UnitPathResponse] = []
    for unit in sorted_units:
        sorted_skills = sorted(unit.skills, key=lambda s: s.order_index)
        skill_responses: List[SkillPathResponse] = []
        for skill in sorted_skills:
            skill_res = calculate_skill_status_and_progress(skill, progress_map, all_skills_ordered)
            skill_responses.append(skill_res)
        
        unit_responses.append(
            UnitPathResponse(
                id=unit.id,
                title=unit.title,
                description=unit.description,
                order_index=unit.order_index,
                color=unit.color,
                skills=skill_responses,
            )
        )

    return CoursePathResponse(
        id=course.id,
        code=course.code,
        title=course.title,
        description=course.description,
        flag_icon=course.flag_icon,
        units=unit_responses,
    )
