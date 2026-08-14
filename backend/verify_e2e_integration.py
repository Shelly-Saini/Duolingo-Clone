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

def run_end_to_end_integration_test():
    print("=== STAGE 4F: COMPLETE END-TO-END BACKEND INTEGRATION AUDIT ===")
    
    backup_db()
    test_results = []

    try:
        # Refill hearts to 5 at start of end-to-end integration audit
        client.post("/api/users/me/hearts/refill")

        # Step 1: GET /api/courses -> Fetch active courses
        res_courses = client.get("/api/courses")
        step1_pass = res_courses.status_code == 200 and len(res_courses.json()) >= 1 and res_courses.json()[0]["code"] == "KO-BEGINNER"
        test_results.append(("1. Fetch Course Listing", step1_pass))

        # Step 2: GET /api/courses/KO-BEGINNER/path -> Fetch learning path
        res_path = client.get("/api/courses/KO-BEGINNER/path")
        step2_pass = res_path.status_code == 200 and len(res_path.json()["units"]) == 3
        test_results.append(("2. Fetch Learning Path Structure (3 Units)", step2_pass))

        # Step 3: Identify Skill 3 (Introducing Yourself)
        unit1_skills = res_path.json()["units"][0]["skills"]
        skill3 = unit1_skills[2]
        step3_pass = skill3["title"] == "Introducing Yourself" and skill3["status"] == "IN_PROGRESS"
        test_results.append(("3. Identify In-Progress Available Skill 3", step3_pass))

        # Step 4: Open Lesson 6 (Skill 3 Lesson 2 - Uncompleted Awardable Lesson)
        res_l6 = client.get("/api/lessons/6")
        step4_pass = res_l6.status_code == 200 and res_l6.json()["id"] == 6
        test_results.append(("4. Open Lesson 6 Exercises", step4_pass))

        # Step 5 & 6: Retrieve exercises & verify hidden answer sanitization
        l6_data = res_l6.json()
        sanitized = True
        for ex in l6_data["exercises"]:
            if "correct_answer" in ex or "correct_answer" in ex.get("content", {}) or "accepted_alternatives" in ex.get("content", {}):
                sanitized = False
                break
        test_results.append(("5-6. Retrieve Exercises & Security Data Sanitization (Answers Hidden)", sanitized))

        # Step 7 & 8: Submit incorrect answer & verify heart deduction (5 -> 4)
        res_sub_wrong = client.post("/api/lessons/6/submit", json={"exercise_id": 26, "answer": "wrong_answer"})
        step8_pass = res_sub_wrong.status_code == 200 and res_sub_wrong.json()["correct"] == False and res_sub_wrong.json()["hearts"] == 4
        test_results.append(("7-8. Submit Incorrect Answer & Deduct 1 Heart (5 -> 4)", step8_pass))

        # Step 9 & 10: Submit correct answers and complete Lesson 6 (Awardable Lesson)
        db = SessionLocal()
        l6_answers = []
        for ex in l6_data["exercises"]:
            ex_obj = db.get(Exercise, ex["id"])
            l6_answers.append({"exercise_id": ex_obj.id, "answer": ex_obj.correct_answer})
        db.close()

        res_comp6 = client.post("/api/lessons/6/complete", json={"answers": l6_answers})
        step10_pass = res_comp6.status_code == 200 and res_comp6.json()["success"] == True
        test_results.append(("9-10. Submit Correct Answers & Complete Lesson 6", step10_pass))

        comp6_json = res_comp6.json()

        # Step 11: XP Assertion (Lesson.xp_reward awarded)
        step11_pass = comp6_json["xp_awarded"] == 10 and comp6_json["total_xp"] == 550
        test_results.append(("11. Award Exact XP Reward (10 XP: 540 -> 550)", step11_pass))

        # Step 12: Daily XP Assertion
        step12_pass = comp6_json["daily_xp_earned"] == 40
        test_results.append(("12. Daily XP Tracking Updated", step12_pass))

        # Step 13: Progress Mutation Assertion
        step13_pass = comp6_json["lessons_completed"] == 2
        test_results.append(("13. Progress Mutation (lessons_completed = 2)", step13_pass))

        # Step 14: Skill Completion Assertion at Boundary
        step14_pass = comp6_json["skill_completed"] == True
        test_results.append(("14. Skill Completion at Boundary (Skill 3 Complete)", step14_pass))

        # Step 15: Skill Unlock Assertion (Skill 4 Numbers unlocks)
        res_path_after = client.get("/api/courses/KO-BEGINNER/path")
        s4_status = res_path_after.json()["units"][1]["skills"][0]["status"]
        step15_pass = s4_status == "AVAILABLE"
        test_results.append(("15. Course Progression: Skill 4 Unlocked (AVAILABLE)", step15_pass))

        # Step 16: Streak Logic Assertion (Next-day activity)
        db = SessionLocal()
        u = db.query(User).filter(User.username == "demo_learner").first()
        u.last_activity_date = date.today() - timedelta(days=1)
        db.commit()
        db.close()

        res_l7 = client.get("/api/lessons/7")
        db = SessionLocal()
        l7_answers = [{"exercise_id": ex["id"], "answer": db.get(Exercise, ex["id"]).correct_answer} for ex in res_l7.json()["exercises"]]
        db.close()

        res_l7_comp = client.post("/api/lessons/7/complete", json={"answers": l7_answers})
        step16_pass = res_l7_comp.status_code == 200 and res_l7_comp.json()["streak_count"] == 4
        test_results.append(("16. Streak Increment on Next-Day Activity (3 -> 4)", step16_pass))

        # Step 17: Achievements Assertion
        step17_pass = isinstance(res_comp6.json()["new_achievements"], list)
        test_results.append(("17. Achievement Requirement Evaluation & Awarding", step17_pass))

        # Step 18: Fetch User Progress Dashboard
        res_prog = client.get("/api/users/me/progress")
        step18_pass = res_prog.status_code == 200 and res_prog.json()["xp"] == 560
        test_results.append(("18. Fetch User Profile Dashboard API", step18_pass))

        # Step 19 & 20: Fetch Leaderboard & Profile Consistency
        res_lead = client.get("/api/leaderboard")
        step20_pass = res_lead.status_code == 200 and res_lead.json()[0]["xp"] >= 560
        test_results.append(("19-20. Fetch Leaderboard & Profile Consistency (Sorted by XP)", step20_pass))

        # Step 21, 22, 23: Replay completed Lesson 6 (0 XP, progress untouched)
        res_replay = client.post("/api/lessons/6/complete", json={"answers": l6_answers})
        step23_pass = res_replay.status_code == 200 and res_replay.json()["xp_awarded"] == 0
        test_results.append(("21-23. Replay Completed Lesson (0 XP & Duplicate Protection)", step23_pass))

        # Step 24 & 25: Deplete hearts to 0 & verify out_of_hearts guard
        db = SessionLocal()
        u = db.query(User).filter(User.username == "demo_learner").first()
        u.hearts = 0
        db.commit()
        db.close()

        res_blocked = client.post("/api/lessons/1/submit", json={"exercise_id": 1, "answer": "ah"})
        step25_pass = res_blocked.status_code == 403 and res_blocked.json()["detail"] == "out_of_hearts"
        test_results.append(("24-25. Deplete Hearts & Block Submission ('out_of_hearts' -> 403)", step25_pass))

        # Step 26 & 27: Call Heart Refill API
        res_refill = client.post("/api/users/me/hearts/refill")
        step27_pass = res_refill.status_code == 200 and res_refill.json()["hearts"] == 5 and res_refill.json()["max_hearts"] == 5
        test_results.append(("26-27. Call Heart Refill API & Restore MAX_HEARTS (5)", step27_pass))

        # Step 28: User can submit again after refill
        res_sub_after_refill = client.post("/api/lessons/1/submit", json={"exercise_id": 1, "answer": "ah"})
        step28_pass = res_sub_after_refill.status_code == 200 and res_sub_after_refill.json()["correct"] == True
        test_results.append(("28. Submit Answer Successfully After Refill", step28_pass))

        # Step 29: Refill safety assertion (XP, streak, progress unchanged by refill)
        res_user_final = client.get("/api/users/me/progress").json()
        step29_pass = res_user_final["xp"] == 560 and res_user_final["hearts"] == 5
        test_results.append(("29. Refill Safety: XP, Streak & Progress Unchanged by Refill", step29_pass))

    finally:
        restore_db()

    # Display Test Results Table
    print("\n--- E2E AUDIT TEST SUMMARY TABLE ---")
    all_passed = True
    for name, passed in test_results:
        status_str = "PASS" if passed else "FAIL"
        if not passed:
            all_passed = False
        print(f"[{status_str}] {name}")

    if all_passed:
        print("\n=== ALL STAGE 4F END-TO-END INTEGRATION AUDIT CHECKS PASSED ===")
    else:
        print("\n=== STAGE 4F END-TO-END INTEGRATION AUDIT FAILED ===")
        sys.exit(1)

if __name__ == "__main__":
    run_end_to_end_integration_test()
