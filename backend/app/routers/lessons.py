import re
from typing import List, Dict, Any, Tuple, Optional
from datetime import date, datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy.orm import Session, joinedload
from app.config import MAX_HEARTS
from app.database import get_db
from app.models import (
    Lesson, Skill, Exercise, User, UserSkillProgress, Course, Unit, Achievement, UserAchievement
)
from app.schemas.lesson import (
    LessonResponse, ExerciseResponse, SubmitAnswerRequest, SubmitAnswerResponse,
    CompleteLessonRequest, CompleteLessonResponse
)
from app.routers.courses import calculate_skill_status_and_progress, DEFAULT_LEARNER_USERNAME
from app.routers.auth import get_current_user_optional

router = APIRouter(
    prefix="/api/lessons",
    tags=["Lessons"],
)


def get_active_learner(request: Request, db: Session) -> User:
    learner = get_current_user_optional(request, db)
    if not learner:
        learner = db.query(User).filter(User.username == DEFAULT_LEARNER_USERNAME).first()
    if not learner:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Learner not found")
    return learner


def normalize_text(text: str) -> str:
    """
    Normalizes text by stripping leading/trailing whitespace and collapsing multiple spaces.
    """
    if not isinstance(text, str):
        return ""
    return re.sub(r'\s+', ' ', text.strip())


def sanitize_exercise_content(content: Any) -> Any:
    """
    Strips hidden answers (e.g. accepted_alternatives) from exercise content
    so the frontend never receives answers before submission.
    """
    if not isinstance(content, dict):
        return content
    
    sanitized = dict(content)
    sanitized.pop("accepted_alternatives", None)
    return sanitized


def evaluate_exercise_answer(exercise: Exercise, submitted_answer: Any) -> Tuple[bool, str]:
    """
    Evaluates a submitted answer against the stored exercise correct_answer and content rules.
    Returns a tuple of (is_correct, feedback_message).
    """
    ex_type = exercise.type

    # 1. MULTIPLE CHOICE
    if ex_type == "multiple_choice":
        if not isinstance(submitted_answer, str):
            return False, "Invalid answer format. Expected string."
        
        sub_norm = normalize_text(submitted_answer).lower()
        corr_norm = normalize_text(exercise.correct_answer).lower()
        if sub_norm == corr_norm:
            return True, "Correct!"
        return False, "Not quite right. Try again."

    # 2. TRANSLATE / WORD BANK
    elif ex_type == "translate":
        if not isinstance(submitted_answer, str):
            return False, "Invalid answer format. Expected string."
        
        sub_norm = normalize_text(submitted_answer).lower()
        corr_norm = normalize_text(exercise.correct_answer).lower()
        if sub_norm == corr_norm:
            return True, "Great job!"
        return False, "Incorrect translation."

    # 3. MATCH PAIRS
    elif ex_type == "match_pairs":
        expected_pairs = exercise.content.get("pairs", []) if isinstance(exercise.content, dict) else []
        expected_set = {(normalize_text(p.get("left", "")).lower(), normalize_text(p.get("right", "")).lower()) for p in expected_pairs}

        if isinstance(submitted_answer, list):
            submitted_set = set()
            for pair in submitted_answer:
                if isinstance(pair, dict):
                    left = normalize_text(str(pair.get("left", ""))).lower()
                    right = normalize_text(str(pair.get("right", ""))).lower()
                    submitted_set.add((left, right))
            
            if submitted_set == expected_set:
                return True, "All pairs matched correctly!"
            return False, "Pair matching incorrect."
        
        elif isinstance(submitted_answer, str):
            if normalize_text(submitted_answer).lower() == normalize_text(exercise.correct_answer).lower():
                return True, "All pairs matched correctly!"
            return False, "Pair matching incorrect."
        
        return False, "Invalid pair submission format."

    # 4. FILL IN THE BLANK
    elif ex_type == "fill_in_blank":
        if not isinstance(submitted_answer, str):
            return False, "Invalid answer format. Expected string."
        
        sub_norm = normalize_text(submitted_answer).lower()
        corr_norm = normalize_text(exercise.correct_answer).lower()
        if sub_norm == corr_norm:
            return True, "Correct!"
        return False, "Incorrect blank answer."

    # 5. TYPE THE ANSWER
    elif ex_type == "type_answer":
        if not isinstance(submitted_answer, str):
            return False, "Invalid answer format. Expected string."
        
        sub_norm = normalize_text(submitted_answer).lower()
        corr_norm = normalize_text(exercise.correct_answer).lower()
        if sub_norm == corr_norm:
            return True, "Excellent!"
        
        # Check against accepted alternatives
        accepted_alts = exercise.content.get("accepted_alternatives", []) if isinstance(exercise.content, dict) else []
        for alt in accepted_alts:
            if normalize_text(alt).lower() == sub_norm:
                return True, "Excellent!"

        return False, "Incorrect answer."

    return False, "Unsupported exercise type."


def verify_learner_lesson_access(lesson: Lesson, db: Session, learner: User) -> UserSkillProgress:
    """
    Verifies if the specified learner is allowed to access the specified lesson
    based on skill availability and sequential lesson order rules.
    Raises HTTPException 403 if access is blocked.
    """
    skill = db.query(Skill).filter(Skill.id == lesson.skill_id).first()
    if not skill:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill not found")

    unit = db.query(Unit).filter(Unit.id == skill.unit_id).first()
    course = db.query(Course).filter(Course.id == unit.course_id).first() if unit else None

    # Fetch learner progress
    progress_map: Dict[int, UserSkillProgress] = {}
    if learner:
        progresses = db.query(UserSkillProgress).filter(UserSkillProgress.user_id == learner.id).all()
        progress_map = {p.skill_id: p for p in progresses}

    # Gather all skills in course order to evaluate lock status
    all_skills_ordered: List[Skill] = []
    if course:
        sorted_units = sorted(course.units, key=lambda u: u.order_index)
        for u in sorted_units:
            all_skills_ordered.extend(sorted(u.skills, key=lambda s: s.order_index))

    # Calculate skill path status
    skill_status_res = calculate_skill_status_and_progress(skill, progress_map, all_skills_ordered)
    if skill_status_res.status == "LOCKED":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Skill '{skill.title}' is locked. Complete previous skills first."
        )

    # Check sequential lesson completion rule within skill
    user_prog = progress_map.get(skill.id)
    lessons_completed = user_prog.lessons_completed if user_prog else 0

    if lesson.order_index > (lessons_completed + 1) and not skill_status_res.is_completed:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Lesson {lesson.order_index} is locked. Complete earlier lessons in this skill first."
        )

    return user_prog


def check_and_award_achievements(learner: User, db: Session) -> List[str]:
    """
    Evaluates achievement requirements against learner stats and records newly earned achievements.
    Returns list of newly earned achievement titles/codes.
    """
    all_achievements = db.query(Achievement).all()
    user_achs = db.query(UserAchievement).filter(UserAchievement.user_id == learner.id).all()
    earned_ids = {ua.achievement_id for ua in user_achs}

    # Total lessons completed across all skills
    progresses = db.query(UserSkillProgress).filter(UserSkillProgress.user_id == learner.id).all()
    total_completed_lessons = sum(p.lessons_completed for p in progresses)
    total_completed_skills = sum(1 for p in progresses if p.is_completed or p.crown_level >= 1)

    newly_earned_codes: List[str] = []

    for ach in all_achievements:
        if ach.id in earned_ids:
            continue

        eligible = False
        if ach.requirement_type == "xp" and learner.xp >= ach.requirement_value:
            eligible = True
        elif ach.requirement_type == "streak" and learner.streak_count >= ach.requirement_value:
            eligible = True
        elif ach.requirement_type == "lessons" and total_completed_lessons >= ach.requirement_value:
            eligible = True
        elif ach.requirement_type == "skills" and total_completed_skills >= ach.requirement_value:
            eligible = True

        if eligible:
            new_ua = UserAchievement(
                user_id=learner.id,
                achievement_id=ach.id,
                earned_at=datetime.utcnow()
            )
            db.add(new_ua)
            newly_earned_codes.append(ach.code)

    return newly_earned_codes


@router.get("/{lesson_id}", response_model=LessonResponse, summary="Get Exercises for Lesson")
def get_lesson(lesson_id: int, request: Request, db: Session = Depends(get_db)):
    """
    Returns exercises for a lesson sorted by order_index.
    Verifies lesson access and sanitizes exercise content to hide answers.
    """
    lesson = (
        db.query(Lesson)
        .options(joinedload(Lesson.exercises))
        .filter(Lesson.id == lesson_id)
        .first()
    )

    if not lesson:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Lesson with ID {lesson_id} not found"
        )

    learner = get_active_learner(request, db)

    # Check learner access rights
    verify_learner_lesson_access(lesson, db, learner)

    # Sort exercises deterministically by order_index
    sorted_exercises = sorted(lesson.exercises, key=lambda e: e.order_index)

    exercise_responses: List[ExerciseResponse] = []
    for ex in sorted_exercises:
        exercise_responses.append(
            ExerciseResponse(
                id=ex.id,
                type=ex.type,
                prompt=ex.prompt,
                content=sanitize_exercise_content(ex.content),  # Strip hidden answers
                order_index=ex.order_index,
                audio_url=ex.audio_url,
            )
        )

    return LessonResponse(
        id=lesson.id,
        title=lesson.title,
        skill_id=lesson.skill_id,
        order_index=lesson.order_index,
        xp_reward=lesson.xp_reward,
        is_legendary=lesson.is_legendary,
        time_limit_seconds=lesson.time_limit_seconds,
        exercises=exercise_responses,
    )


@router.post("/{lesson_id}/submit", response_model=SubmitAnswerResponse, summary="Submit Exercise Answer")
def submit_exercise_answer(lesson_id: int, req_payload: SubmitAnswerRequest, request: Request, db: Session = Depends(get_db)):
    """
    Evaluates one exercise answer submission. Deducts 1 heart on wrong answer (floored at 0).
    Blocks attempt if learner has 0 hearts. Returns current heart count.
    """
    learner = get_active_learner(request, db)

    # Hearts check: zero-heart learner cannot submit attempts requiring hearts
    if learner.hearts <= 0:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="out_of_hearts"
        )

    # 1. Find lesson
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Lesson with ID {lesson_id} not found"
        )

    # 2. Check lesson access
    verify_learner_lesson_access(lesson, db, learner)

    # 3. Find exercise
    exercise = db.query(Exercise).filter(Exercise.id == req_payload.exercise_id).first()
    if not exercise:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Exercise with ID {req_payload.exercise_id} not found"
        )

    # 4. Cross-lesson exercise protection: exercise MUST belong to lesson_id
    if exercise.lesson_id != lesson_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Exercise {req_payload.exercise_id} does not belong to lesson {lesson_id}"
        )

    # 5. Evaluate answer
    is_correct, feedback_msg = evaluate_exercise_answer(exercise, req_payload.answer)

    # Hearts mutation rule: Deduct 1 heart on incorrect answer
    if not is_correct:
        learner.hearts = max(learner.hearts - 1, 0)
        db.commit()

    resp_correct_answer = None if is_correct else exercise.correct_answer

    return SubmitAnswerResponse(
        exercise_id=exercise.id,
        correct=is_correct,
        message=feedback_msg,
        correct_answer=resp_correct_answer,
        hearts=learner.hearts,
    )


@router.post("/{lesson_id}/complete", response_model=CompleteLessonResponse, summary="Complete Lesson & Mutate Progress")
def complete_lesson(lesson_id: int, req_payload: CompleteLessonRequest, request: Request, db: Session = Depends(get_db)):
    """
    Validates complete lesson submission, updates progress, awards XP/daily XP, updates streak,
    and checks achievements in one atomic transaction. Does NOT deduct hearts.
    """
    learner = get_active_learner(request, db)

    if learner.hearts <= 0:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="out_of_hearts"
        )

    # 1. Find lesson
    lesson = db.query(Lesson).options(joinedload(Lesson.exercises)).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Lesson with ID {lesson_id} not found"
        )

    # 2. Check lesson access
    verify_learner_lesson_access(lesson, db, learner)

    # 3. Validate exercise submissions map
    submitted_map = {ans.exercise_id: ans.answer for ans in req_payload.answers}
    lesson_exercise_ids = {ex.id for ex in lesson.exercises}

    if set(submitted_map.keys()) != lesson_exercise_ids:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Submitted answers do not match the required exercises for this lesson."
        )

    # 4. Server-Side Answer Re-Evaluation for all exercises
    for ex in lesson.exercises:
        sub_ans = submitted_map[ex.id]
        is_corr, _ = evaluate_exercise_answer(ex, sub_ans)
        if not is_corr:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Lesson completion failed: exercise {ex.id} is incorrect."
            )

    # 5. Fetch UserSkillProgress & Determine Awardable Rule
    skill = db.query(Skill).filter(Skill.id == lesson.skill_id).first()
    user_prog = (
        db.query(UserSkillProgress)
        .filter(UserSkillProgress.user_id == learner.id, UserSkillProgress.skill_id == skill.id)
        .first()
    )

    if not user_prog:
        user_prog = UserSkillProgress(
            user_id=learner.id,
            skill_id=skill.id,
            lessons_completed=0,
            crown_level=0,
            is_completed=False,
            is_legendary=False
        )
        db.add(user_prog)
        db.flush()

    curr_lessons_completed = user_prog.lessons_completed

    # Check lesson ordering rule
    if lesson.order_index > (curr_lessons_completed + 1) and not user_prog.is_completed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot complete Lesson {lesson.order_index} out of order."
        )

    # Awardable determination: Award XP/progress ONLY if lesson.order_index == curr_lessons_completed + 1
    is_awardable = (lesson.order_index == curr_lessons_completed + 1) and not user_prog.is_completed
    xp_awarded = lesson.xp_reward if is_awardable else 0

    if is_awardable:
        # Increment progress
        user_prog.lessons_completed = min(user_prog.lessons_completed + 1, skill.total_lessons)
        if user_prog.lessons_completed >= skill.total_lessons:
            user_prog.is_completed = True
            user_prog.crown_level = max(user_prog.crown_level, 1)

        # Award XP & Daily XP
        learner.xp += xp_awarded
        learner.daily_xp_earned += xp_awarded

    # Streak Logic (Runs on any successful lesson activity)
    today = date.today()
    last_act = learner.last_activity_date

    if last_act is None:
        learner.streak_count = 1
    elif last_act == today:
        pass  # Streak count unchanged for multiple completions on same day
    elif last_act == (today - timedelta(days=1)):
        learner.streak_count += 1
    else:
        learner.streak_count = 1  # Missed day reset

    learner.last_activity_date = today

    # Achievements check inside transaction
    newly_earned_achievements = check_and_award_achievements(learner, db)

    # Commit atomic transaction
    db.commit()

    daily_goal_reached = (learner.daily_xp_earned >= learner.daily_xp_goal)

    return CompleteLessonResponse(
        success=True,
        lesson_id=lesson.id,
        lesson_completed=True,
        xp_awarded=xp_awarded,
        total_xp=learner.xp,
        daily_xp_earned=learner.daily_xp_earned,
        daily_goal_reached=daily_goal_reached,
        lessons_completed=user_prog.lessons_completed,
        skill_completed=user_prog.is_completed,
        streak_count=learner.streak_count,
        hearts=learner.hearts,
        new_achievements=newly_earned_achievements,
    )
