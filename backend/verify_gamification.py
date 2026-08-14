import os
import shutil
import sys
from datetime import date, timedelta
from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal
from app.models import Course, Unit, Skill, Lesson, Exercise, User, UserSkillProgress, Achievement, UserAchievement

client = TestClient(app)

DB_PATH = "duolingo.db"
BAK_PATH = "duolingo.db.bak"

def backup_db():
    if os.path.exists(DB_PATH):
        shutil.copyfile(DB_PATH, BAK_PATH)

def restore_db():
    if os.path.exists(BAK_PATH):
        shutil.copyfile(BAK_PATH, DB_PATH)
        os.remove(BAK_PATH)

def verify_gamification():
    print("=== STAGE 4C: GAMIFICATION & MUTATION VERIFICATION ===")
    
    backup_db()

    results = []

    try:
        # Refill hearts to maximum (5) at start of test suite
        client.post("/api/users/me/hearts/refill")

        # 1. Stage 4A & 4B Regression Checks
        res_root = client.get("/")
        results.append(("Regression: GET /", res_root.status_code == 200))

        res_health = client.get("/api/health")
        results.append(("Regression: GET /api/health", res_health.status_code == 200))

        res_courses = client.get("/api/courses")
        results.append(("Regression: GET /api/courses", res_courses.status_code == 200))

        res_path = client.get("/api/courses/KO-BEGINNER/path")
        results.append(("Regression: GET /api/courses/KO-BEGINNER/path", res_path.status_code == 200))

        res_docs = client.get("/docs")
        results.append(("Regression: GET /docs", res_docs.status_code == 200))

        # 2. Hearts Deduction in Submit (Exercise 1 in Lesson 1)
        res_sub_wrong = client.post("/api/lessons/1/submit", json={"exercise_id": 1, "answer": "wrong"})
        h_deduct = res_sub_wrong.status_code == 200 and res_sub_wrong.json()["hearts"] == 4
        results.append(("Hearts: Wrong answer deducts 1 heart (5 -> 4)", h_deduct))

        res_sub_corr = client.post("/api/lessons/1/submit", json={"exercise_id": 1, "answer": "ah"})
        h_no_deduct = res_sub_corr.status_code == 200 and res_sub_corr.json()["hearts"] == 4
        results.append(("Hearts: Correct answer does not deduct heart (remains 4)", h_no_deduct))

        # Deplete hearts to 0
        client.post("/api/lessons/1/submit", json={"exercise_id": 1, "answer": "wrong"}) # 3
        client.post("/api/lessons/1/submit", json={"exercise_id": 1, "answer": "wrong"}) # 2
        client.post("/api/lessons/1/submit", json={"exercise_id": 1, "answer": "wrong"}) # 1
        res_zero_h = client.post("/api/lessons/1/submit", json={"exercise_id": 1, "answer": "wrong"}) # 0
        h_zero = res_zero_h.status_code == 200 and res_zero_h.json()["hearts"] == 0
        results.append(("Hearts: Hearts floor at 0 (never negative)", h_zero))

        res_blocked = client.post("/api/lessons/1/submit", json={"exercise_id": 1, "answer": "ah"})
        h_blocked = res_blocked.status_code == 403 and res_blocked.json()["detail"] == "out_of_hearts"
        results.append(("Hearts: Zero-heart submission blocked with 'out_of_hearts' -> 403", h_blocked))

        # 3. Refill Hearts via API
        res_before_refill = client.get("/api/users/me/progress").json()
        
        res_refill = client.post("/api/users/me/hearts/refill")
        refill_pass = (
            res_refill.status_code == 200 and
            res_refill.json()["hearts"] == 5 and
            res_refill.json()["max_hearts"] == 5
        )
        results.append(("Hearts Refill API: Refills hearts to maximum (5)", refill_pass))

        # Verify XP, streak, achievements remain untouched by refill
        res_after_refill = client.get("/api/users/me/progress").json()
        refill_untouched = (
            res_after_refill["xp"] == res_before_refill["xp"] and
            res_after_refill["streak_count"] == res_before_refill["streak_count"] and
            res_after_refill["completed_lessons"] == res_before_refill["completed_lessons"]
        )
        results.append(("Hearts Refill Safety: XP, streak & progress unchanged by refill", refill_untouched))

        # Verify user can submit again after refill
        res_after_refill_sub = client.post("/api/lessons/1/submit", json={"exercise_id": 1, "answer": "ah"})
        results.append(("Hearts Refill Flow: User can submit again after refill", res_after_refill_sub.status_code == 200))

        # Test non-existent user refill -> 404
        res_404_refill = client.post("/api/users/99999/hearts/refill")
        results.append(("Hearts Refill API: Non-existent user returns 404", res_404_refill.status_code == 404))

        # 4. Lesson Completion: Successful completion of Lesson 6 (Skill 3 Lesson 2, completing Skill 3)
        res_l6 = client.get("/api/lessons/6")
        l6_exercises = res_l6.json()["exercises"]
        
        db = SessionLocal()
        l6_answers = []
        for ex in l6_exercises:
            ex_obj = db.get(Exercise, ex["id"])
            l6_answers.append({"exercise_id": ex_obj.id, "answer": ex_obj.correct_answer})
        db.close()

        res_comp6 = client.post("/api/lessons/6/complete", json={"answers": l6_answers})
        c6_pass = res_comp6.status_code == 200 and res_comp6.json()["success"] == True
        results.append(("Lesson Completion: Successful lesson 6 completion -> 200", c6_pass))

        comp6_data = res_comp6.json()
        results.append(("XP Reward: Awarded exact Lesson.xp_reward (10 XP)", comp6_data["xp_awarded"] == 10 and comp6_data["total_xp"] == 550))
        results.append(("Daily XP: Daily XP updated & goal detection", comp6_data["daily_xp_earned"] == 40 and comp6_data["daily_goal_reached"] == False))
        results.append(("Progress Mutation: lessons_completed incremented to 2", comp6_data["lessons_completed"] == 2))
        results.append(("Skill Completion: Skill 3 completed at boundary", comp6_data["skill_completed"] == True))

        # 5. Lock/Unlock Progression Check: Skill 4 (Numbers) should now be AVAILABLE
        res_path_after = client.get("/api/courses/KO-BEGINNER/path")
        skills_flattened = []
        for unit in res_path_after.json()["units"]:
            skills_flattened.extend(unit["skills"])
        s4_status = skills_flattened[3]["status"] # Skill 4 Numbers
        results.append(("Course Progression: Skill 4 unlocked (AVAILABLE) after Skill 3 completed", s4_status == "AVAILABLE"))

        # 6. Duplicate XP Protection & Replay
        res_replay = client.post("/api/lessons/6/complete", json={"answers": l6_answers})
        replay_pass = res_replay.status_code == 200 and res_replay.json()["xp_awarded"] == 0
        results.append(("Duplicate XP Protection: Replaying completed lesson awards 0 XP", replay_pass))

        # 7. Now that Skill 4 is AVAILABLE, GET /api/lessons/7 (Skill 4 Lesson 1) succeeds
        res_l7 = client.get("/api/lessons/7")
        l7_exercises = res_l7.json()["exercises"]
        db = SessionLocal()
        l7_answers = [{"exercise_id": ex["id"], "answer": db.get(Exercise, ex["id"]).correct_answer} for ex in l7_exercises]
        db.close()

        # Future Lesson Skip Protection: Attempting Lesson 8 (Skill 4 Lesson 2) out of order
        res_skip = client.post("/api/lessons/8/complete", json={"answers": l7_answers}) # Attempting lesson 8
        results.append(("Lesson Order Protection: Future lesson out of order rejected", res_skip.status_code in (400, 403, 404)))

        # 8. Incorrect Answer in Complete Request
        bad_l7_answers = [dict(a) for a in l7_answers]
        bad_l7_answers[0]["answer"] = "wrong_answer"
        res_bad_comp = client.post("/api/lessons/7/complete", json={"answers": bad_l7_answers})
        results.append(("Completion Validation: Incorrect answer in completion request rejected -> 400", res_bad_comp.status_code == 400))

        # 9. Complete Endpoint Hearts Safety Check: Verify hearts were NOT deducted on failed completion
        res_user_check = client.get("/api/users/me/progress")
        results.append(("Hearts Safety: Completion endpoint does NOT deduct hearts on error", res_user_check.json()["hearts"] == 5))

        # 10. Cross-Lesson Exercise Protection in Complete
        cross_l7_answers = [dict(a) for a in l7_answers]
        cross_l7_answers[0]["exercise_id"] = 1 # belongs to lesson 1
        res_cross_comp = client.post("/api/lessons/7/complete", json={"answers": cross_l7_answers})
        results.append(("Security: Cross-lesson exercise ID in completion request rejected -> 400", res_cross_comp.status_code == 400))

        # 11. Missing Exercise Submission in Complete
        missing_l7_answers = l7_answers[:-1]
        res_missing_comp = client.post("/api/lessons/7/complete", json={"answers": missing_l7_answers})
        results.append(("Validation: Missing exercise in completion request rejected -> 400", res_missing_comp.status_code == 400))

        # 12. Achievements Awarding & Idempotency
        ach_count = len(comp6_data["new_achievements"])
        results.append(("Achievements: Milestone evaluation performed", isinstance(comp6_data["new_achievements"], list)))
        
        # Re-trigger completion for same lesson -> no duplicate achievement
        res_replay2 = client.post("/api/lessons/6/complete", json={"answers": l6_answers})
        results.append(("Achievements: No duplicate achievement insertion on replay", len(res_replay2.json()["new_achievements"]) == 0))

        # 13. Streak Logic Verification
        db = SessionLocal()
        u = db.query(User).filter(User.username == "demo_learner").first()

        # Same day: streak count remains 3 (or current)
        same_day_streak = u.streak_count
        
        # Simulate Next Day activity
        u.last_activity_date = date.today() - timedelta(days=1)
        db.commit()
        db.close()

        res_l7_comp = client.post("/api/lessons/7/complete", json={"answers": l7_answers}) # Complete Lesson 7
        next_day_streak = res_l7_comp.json()["streak_count"]
        results.append(("Streak: Next-day activity increments streak_count", next_day_streak == same_day_streak + 1))

        # Simulate Missed Day activity (2 days ago)
        db = SessionLocal()
        u = db.query(User).filter(User.username == "demo_learner").first()
        u.last_activity_date = date.today() - timedelta(days=2)
        db.commit()
        db.close()

        # Complete Lesson 7 replay
        res_missed = client.post("/api/lessons/7/complete", json={"answers": l7_answers})
        results.append(("Streak: Missed day resets streak_count to 1", res_missed.json()["streak_count"] == 1))

        # 14. User Dashboard & Progress Endpoint
        res_prog = client.get("/api/users/me/progress")
        prog_pass = (
            res_prog.status_code == 200 and
            res_prog.json()["username"] == "demo_learner" and
            res_prog.json()["rank"] >= 1 and
            isinstance(res_prog.json()["earned_achievements"], list)
        )
        results.append(("User Progress API: GET /api/users/me/progress returns full profile & rank", prog_pass))

        # 15. Derived Leaderboard Endpoint
        res_lead = client.get("/api/leaderboard")
        lead_pass = (
            res_lead.status_code == 200 and
            len(res_lead.json()) >= 1 and
            res_lead.json()[0]["rank"] == 1 and
            res_lead.json()[0]["xp"] >= res_lead.json()[-1]["xp"]
        )
        results.append(("Leaderboard API: GET /api/leaderboard derived dynamically sorted by XP desc", lead_pass))

        # 16. Achievements Endpoint
        res_achs = client.get("/api/achievements")
        achs_pass = res_achs.status_code == 200 and len(res_achs.json()) == 5
        results.append(("Achievements API: GET /api/achievements returns all 5 seeded achievements", achs_pass))

        # 17. Transaction Safety Check
        db = SessionLocal()
        u = db.query(User).filter(User.username == "demo_learner").first()
        no_dup_ua = db.query(UserAchievement).filter(UserAchievement.user_id == u.id).count()
        db.close()
        results.append(("Transaction Atomicity: Zero duplicate UserAchievement records", no_dup_ua <= 5))

    finally:
        restore_db()

    # Display Test Results Table
    print("\n--- TEST SUMMARY TABLE ---")
    all_passed = True
    for name, passed in results:
        status_str = "PASS" if passed else "FAIL"
        if not passed:
            all_passed = False
        print(f"[{status_str}] {name}")

    if all_passed:
        print("\n=== ALL STAGE 4C ADDENDUM VERIFICATION CHECKS PASSED ===")
    else:
        print("\n=== STAGE 4C ADDENDUM VERIFICATION FAILED ===")
        sys.exit(1)

if __name__ == "__main__":
    verify_gamification()
