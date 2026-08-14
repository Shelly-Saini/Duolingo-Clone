from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy import func
from sqlalchemy.orm import Session
from app.config import MAX_HEARTS
from app.database import get_db
from app.models import User, UserSkillProgress, Achievement, UserAchievement
from app.schemas.user import UserProfileResponse, LeaderboardUserResponse, AchievementResponse, HeartRefillResponse
from app.routers.courses import DEFAULT_LEARNER_USERNAME
from app.routers.auth import get_current_user_optional

router = APIRouter(
    tags=["Users & Gamification"],
)


def get_user_rank(user: User, db: Session) -> int:
    """
    Calculates user's dynamic leaderboard rank based on XP descending.
    """
    higher_xp_count = db.query(func.count(User.id)).filter(User.xp > user.xp).scalar()
    return (higher_xp_count or 0) + 1


@router.get("/api/users/me/progress", response_model=UserProfileResponse, summary="Get Current Learner Progress")
@router.get("/api/users/{user_id}/progress", response_model=UserProfileResponse, summary="Get User Profile & Progress")
def get_user_progress(request: Request, user_id: Optional[str] = "me", db: Session = Depends(get_db)):
    """
    Returns full gamification status for user (XP, streak, hearts, gems, achievements, completed skills).
    """
    if user_id == "me":
        auth_user = get_current_user_optional(request, db)
        if auth_user:
            user = auth_user
        else:
            user = db.query(User).filter(User.username == DEFAULT_LEARNER_USERNAME).first()
    elif user_id == "demo_learner":
        user = db.query(User).filter(User.username == DEFAULT_LEARNER_USERNAME).first()
    else:
        try:
            uid = int(user_id)
            user = db.query(User).filter(User.id == uid).first()
        except ValueError:
            user = db.query(User).filter(User.username == user_id).first()

    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    # Fetch progress counts
    progresses = db.query(UserSkillProgress).filter(UserSkillProgress.user_id == user.id).all()
    completed_lessons = sum(p.lessons_completed for p in progresses)
    completed_skills = sum(1 for p in progresses if p.is_completed or p.crown_level >= 1)

    # Fetch earned achievements
    all_achievements = db.query(Achievement).all()
    user_achievements = db.query(UserAchievement).filter(UserAchievement.user_id == user.id).all()
    earned_map = {ua.achievement_id: ua.earned_at for ua in user_achievements}

    ach_responses: List[AchievementResponse] = []
    for ach in all_achievements:
        is_earned = ach.id in earned_map
        ach_responses.append(
            AchievementResponse(
                id=ach.id,
                code=ach.code,
                title=ach.title,
                description=ach.description,
                icon=ach.icon,
                requirement_type=ach.requirement_type,
                requirement_value=ach.requirement_value,
                is_earned=is_earned,
                earned_at=earned_map.get(ach.id),
            )
        )

    rank = get_user_rank(user, db)

    return UserProfileResponse(
        id=user.id,
        username=user.username,
        xp=user.xp,
        streak_count=user.streak_count,
        hearts=user.hearts,
        gems=user.gems,
        daily_xp_goal=user.daily_xp_goal,
        daily_xp_earned=user.daily_xp_earned,
        last_activity_date=user.last_activity_date,
        completed_lessons=completed_lessons,
        completed_skills=completed_skills,
        rank=rank,
        earned_achievements=ach_responses,
    )


@router.post("/api/users/me/hearts/refill", response_model=HeartRefillResponse, summary="Refill Hearts for Learner")
@router.post("/api/users/{user_id}/hearts/refill", response_model=HeartRefillResponse, summary="Refill Hearts to Maximum")
def refill_user_hearts(request: Request, user_id: Optional[str] = "me", db: Session = Depends(get_db)):
    """
    Refills user's hearts to application MAX_HEARTS (5). Does not accept arbitrary heart parameters.
    """
    if user_id == "me":
        auth_user = get_current_user_optional(request, db)
        if auth_user:
            user = auth_user
        else:
            user = db.query(User).filter(User.username == DEFAULT_LEARNER_USERNAME).first()
    elif user_id == "demo_learner":
        user = db.query(User).filter(User.username == DEFAULT_LEARNER_USERNAME).first()
    else:
        try:
            uid = int(user_id)
            user = db.query(User).filter(User.id == uid).first()
        except ValueError:
            user = db.query(User).filter(User.username == user_id).first()

    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    user.hearts = MAX_HEARTS
    db.commit()

    return HeartRefillResponse(
        user_id=user.id,
        username=user.username,
        hearts=user.hearts,
        max_hearts=MAX_HEARTS,
    )


@router.get("/api/leaderboard", response_model=List[LeaderboardUserResponse], summary="Get XP Leaderboard")
def get_leaderboard(db: Session = Depends(get_db)):
    """
    Returns global leaderboard sorted dynamically by XP descending and username ascending.
    """
    users = db.query(User).order_by(User.xp.desc(), User.username.asc()).limit(50).all()
    
    leaderboard: List[LeaderboardUserResponse] = []
    for idx, u in enumerate(users, start=1):
        leaderboard.append(
            LeaderboardUserResponse(
                rank=idx,
                username=u.username,
                xp=u.xp,
                streak_count=u.streak_count,
            )
        )
    return leaderboard


@router.get("/api/achievements", response_model=List[AchievementResponse], summary="List All Achievements")
def list_achievements(request: Request, db: Session = Depends(get_db)):
    """
    Returns all system achievement definitions with earned status for authenticated learner.
    """
    learner = get_current_user_optional(request, db)
    if not learner:
        learner = db.query(User).filter(User.username == DEFAULT_LEARNER_USERNAME).first()

    earned_map = {}
    if learner:
        user_achs = db.query(UserAchievement).filter(UserAchievement.user_id == learner.id).all()
        earned_map = {ua.achievement_id: ua.earned_at for ua in user_achs}

    all_achievements = db.query(Achievement).order_by(Achievement.id.asc()).all()
    responses: List[AchievementResponse] = []
    for ach in all_achievements:
        responses.append(
            AchievementResponse(
                id=ach.id,
                code=ach.code,
                title=ach.title,
                description=ach.description,
                icon=ach.icon,
                requirement_type=ach.requirement_type,
                requirement_value=ach.requirement_value,
                is_earned=(ach.id in earned_map),
                earned_at=earned_map.get(ach.id),
            )
        )
    return responses
