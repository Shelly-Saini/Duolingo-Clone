import sys
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models import (
    Course, Unit, Skill, Lesson, Exercise,
    User, UserSkillProgress, Achievement, UserAchievement
)
from app.seed import seed_database

def verify_seed():
    print("=== STAGE 3: SEED & IDEMPOTENCY VERIFICATION ===")
    
    # -------------------------------------------------------------
    # 1. RUN SEED FIRST TIME
    # -------------------------------------------------------------
    print("\n--- FIRST SEED EXECUTION ---")
    seed_database()
    
    db: Session = SessionLocal()
    try:
        c1_course = db.query(Course).filter(Course.code == "KO-BEGINNER").first()
        c1_units = db.query(Unit).count()
        c1_skills = db.query(Skill).count()
        c1_lessons = db.query(Lesson).count()
        c1_exercises = db.query(Exercise).count()
        c1_users = db.query(User).count()
        c1_achievements = db.query(Achievement).count()
        
        print(f"Run 1 Counts: Course={c1_course.code if c1_course else None}, Units={c1_units}, Skills={c1_skills}, Lessons={c1_lessons}, Exercises={c1_exercises}, Users={c1_users}, Achievements={c1_achievements}")
    finally:
        db.close()

    # -------------------------------------------------------------
    # 2. RUN SEED SECOND TIME (IDEMPOTENCY CHECK)
    # -------------------------------------------------------------
    print("\n--- SECOND SEED EXECUTION (IDEMPOTENCY CHECK) ---")
    seed_database()

    db = SessionLocal()
    try:
        c2_course = db.query(Course).filter(Course.code == "KO-BEGINNER").first()
        c2_units = db.query(Unit).count()
        c2_skills = db.query(Skill).count()
        c2_lessons = db.query(Lesson).count()
        c2_exercises = db.query(Exercise).count()
        c2_users = db.query(User).count()
        c2_achievements = db.query(Achievement).count()

        print(f"Run 2 Counts: Course={c2_course.code if c2_course else None}, Units={c2_units}, Skills={c2_skills}, Lessons={c2_lessons}, Exercises={c2_exercises}, Users={c2_users}, Achievements={c2_achievements}")

        # Idempotency assertions
        assert c1_units == c2_units, f"Unit count mismatch: {c1_units} vs {c2_units}"
        assert c1_skills == c2_skills, f"Skill count mismatch: {c1_skills} vs {c2_skills}"
        assert c1_lessons == c2_lessons, f"Lesson count mismatch: {c1_lessons} vs {c2_lessons}"
        assert c1_exercises == c2_exercises, f"Exercise count mismatch: {c1_exercises} vs {c2_exercises}"
        assert c1_users == c2_users, f"User count mismatch: {c1_users} vs {c2_users}"
        assert c1_achievements == c2_achievements, f"Achievement count mismatch: {c1_achievements} vs {c2_achievements}"
        print("[OK] Idempotency Verification PASSED: Second seed run produced identical counts (0 duplicates).")

        # -------------------------------------------------------------
        # 3. DETAILED DATA INTEGRITY CHECKS
        # -------------------------------------------------------------
        print("\n--- DATA INTEGRITY & STRUCTURE CHECKS ---")
        
        # Course checks
        assert c2_course is not None, "Course KO-BEGINNER missing!"
        assert c2_units == 3, f"Expected 3 units, got {c2_units}"
        assert c2_skills == 9, f"Expected 9 skills, got {c2_skills}"
        assert c2_lessons == 18, f"Expected 18 lessons, got {c2_lessons}"
        assert 90 <= c2_exercises <= 108, f"Expected 90-108 exercises, got {c2_exercises}"
        print(f"[OK] Structure Verification PASSED: Course '{c2_course.title}' has {c2_units} Units, {c2_skills} Skills, {c2_lessons} Lessons, {c2_exercises} Exercises.")

        # Exercise types distribution check
        type_counts = {}
        for ex in db.query(Exercise).all():
            type_counts[ex.type] = type_counts.get(ex.type, 0) + 1
            assert ex.content is not None, f"Exercise {ex.id} has empty content!"
            assert ex.correct_answer != "", f"Exercise {ex.id} has empty correct_answer!"

        required_types = {"multiple_choice", "translate", "match_pairs", "fill_in_blank", "type_answer"}
        missing_types = required_types - set(type_counts.keys())
        assert not missing_types, f"Missing exercise types: {missing_types}"
        print(f"[OK] Exercise Types Verification PASSED: All 5 types present {type_counts}.")

        # Learner Progress Checks
        demo_learner = db.query(User).filter(User.username == "demo_learner").first()
        assert demo_learner is not None, "demo_learner user not found!"
        
        progresses = db.query(UserSkillProgress).filter(UserSkillProgress.user_id == demo_learner.id).all()
        assert len(progresses) == 3, f"Expected 3 progress records, got {len(progresses)}"

        completed_count = 0
        in_progress_count = 0
        for p in progresses:
            skill = db.get(Skill, p.skill_id)
            assert p.lessons_completed <= skill.total_lessons, f"Progress lessons_completed ({p.lessons_completed}) exceeds total_lessons ({skill.total_lessons})!"
            if p.is_completed:
                completed_count += 1
            else:
                in_progress_count += 1

        print(f"[OK] Learner Progress Verification PASSED: demo_learner has {completed_count} completed skills and {in_progress_count} in-progress skill.")

        # Leaderboard Dynamic Ranking Check
        leaderboard = db.query(User).order_by(User.xp.desc()).all()
        rank_usernames = [u.username for u in leaderboard]
        expected_rank = ["seoulstar", "minji_demo", "hanul_demo", "jiyoon_demo", "demo_learner"]
        assert rank_usernames == expected_rank, f"Leaderboard rank mismatch: {rank_usernames} vs {expected_rank}"
        print(f"[OK] Dynamic Leaderboard Ranking Verification PASSED: Ranks = {[(u.username, u.xp) for u in leaderboard]}.")

        # Achievement Checks
        user_achs = db.query(UserAchievement).filter(UserAchievement.user_id == demo_learner.id).all()
        assert len(user_achs) == 5, f"Expected 5 user achievements for demo_learner, got {len(user_achs)}"
        print(f"[OK] Achievements Verification PASSED: demo_learner holds {len(user_achs)} earned achievements.")

        print("\n=== ALL STAGE 3 SEED CHECKS & VERIFICATIONS PASSED ===")
        return True

    except Exception as e:
        print(f"\n[FAIL] Verification error: {e}")
        sys.exit(1)
    finally:
        db.close()

if __name__ == "__main__":
    verify_seed()
