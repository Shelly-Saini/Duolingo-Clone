import os
import shutil
import sys
from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal
from app.models import Course, Unit, Skill, Lesson, Exercise, User, UserSkillProgress, Achievement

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

def verify_lesson_api():
    print("=== STAGE 4B: LESSON PLAYER API & ANSWER EVALUATION VERIFICATION ===")
    
    backup_db()

    # Record database baseline stats
    db = SessionLocal()
    try:
        base_user = db.query(User).filter(User.username == "demo_learner").first()
        base_xp, base_hearts, base_streak = base_user.xp, base_user.hearts, base_user.streak_count
        base_counts = {
            "courses": db.query(Course).count(),
            "units": db.query(Unit).count(),
            "skills": db.query(Skill).count(),
            "lessons": db.query(Lesson).count(),
            "exercises": db.query(Exercise).count(),
            "users": db.query(User).count(),
            "achievements": db.query(Achievement).count(),
        }
    finally:
        db.close()

    test_results = []

    try:
        # 1. Stage 4A Regression Checks
        res_root = client.get("/")
        test_results.append(("Regression: GET /", res_root.status_code == 200))

        res_health = client.get("/api/health")
        test_results.append(("Regression: GET /api/health", res_health.status_code == 200))

        res_courses = client.get("/api/courses")
        test_results.append(("Regression: GET /api/courses", res_courses.status_code == 200))

        res_path = client.get("/api/courses/KO-BEGINNER/path")
        test_results.append(("Regression: GET /api/courses/KO-BEGINNER/path", res_path.status_code == 200))

        res_docs = client.get("/docs")
        test_results.append(("Regression: GET /docs", res_docs.status_code == 200))

        # 2. GET /api/lessons/{id} Retrieval & Security Checks
        res_l1 = client.get("/api/lessons/1")
        l1_pass = res_l1.status_code == 200
        if l1_pass:
            data_l1 = res_l1.json()
            l1_pass = (
                data_l1["id"] == 1 and
                len(data_l1["exercises"]) == 5 and
                data_l1["exercises"][0]["order_index"] == 1 and
                data_l1["exercises"][1]["order_index"] == 2
            )
            # Security Data Exposure check: ensure correct_answer & accepted_alternatives are absent
            for ex in data_l1["exercises"]:
                if "correct_answer" in ex or "correct_answer" in ex.get("content", {}) or "accepted_alternatives" in ex.get("content", {}):
                    l1_pass = False
                    break

        test_results.append(("Lesson Retrieval: GET /api/lessons/1 (Accessible & Data Sanitized)", l1_pass))

        # 3. GET Invalid Lesson -> 404
        res_invalid = client.get("/api/lessons/9999")
        test_results.append(("Lesson Retrieval: GET /api/lessons/9999 (Invalid -> 404)", res_invalid.status_code == 404))

        # 4. GET Locked Lesson -> 403 (Lesson 7 belongs to Skill 4 Numbers which is LOCKED)
        res_locked = client.get("/api/lessons/7")
        test_results.append(("Lesson Retrieval: GET /api/lessons/7 (Locked Skill -> 403)", res_locked.status_code == 403))

        # Refill hearts prior to evaluation tests
        client.post("/api/users/me/hearts/refill")

        # 5. Answer Submission — Multiple Choice (Exercise 1)
        res_mc_correct = client.post("/api/lessons/1/submit", json={"exercise_id": 1, "answer": "ah"})
        mc_c_pass = res_mc_correct.status_code == 200 and res_mc_correct.json()["correct"] == True
        test_results.append(("Evaluation: Multiple Choice (Correct)", mc_c_pass))

        res_mc_wrong = client.post("/api/lessons/1/submit", json={"exercise_id": 1, "answer": "oo"})
        mc_w_pass = res_mc_wrong.status_code == 200 and res_mc_wrong.json()["correct"] == False and res_mc_wrong.json()["correct_answer"] == "ah"
        test_results.append(("Evaluation: Multiple Choice (Incorrect + Returns Feedback)", mc_w_pass))

        # Refill hearts after wrong answer test
        client.post("/api/users/me/hearts/refill")

        # 6. Answer Submission — Translate / Word Bank (Exercise 13 in Lesson 3)
        res_tr_correct = client.post("/api/lessons/3/submit", json={"exercise_id": 13, "answer": "Hello"})
        tr_c_pass = res_tr_correct.status_code == 200 and res_tr_correct.json()["correct"] == True
        test_results.append(("Evaluation: Translate Word Bank (Correct)", tr_c_pass))

        res_tr_wrong = client.post("/api/lessons/3/submit", json={"exercise_id": 13, "answer": "Goodbye"})
        tr_w_pass = res_tr_wrong.status_code == 200 and res_tr_wrong.json()["correct"] == False
        test_results.append(("Evaluation: Translate Word Bank (Incorrect)", tr_w_pass))

        client.post("/api/users/me/hearts/refill")

        # 7. Answer Submission — Match Pairs (Exercise 4 in Lesson 1)
        pairs_correct = [{"left": "이", "right": "ee"}, {"left": "아", "right": "ah"}, {"left": "오", "right": "oh"}]  # Re-ordered array
        res_mp_correct = client.post("/api/lessons/1/submit", json={"exercise_id": 4, "answer": pairs_correct})
        mp_c_pass = res_mp_correct.status_code == 200 and res_mp_correct.json()["correct"] == True
        test_results.append(("Evaluation: Match Pairs (Correct with Reordered Array)", mp_c_pass))

        pairs_wrong = [{"left": "아", "right": "ee"}, {"left": "이", "right": "ah"}, {"left": "오", "right": "oh"}]
        res_mp_wrong = client.post("/api/lessons/1/submit", json={"exercise_id": 4, "answer": pairs_wrong})
        mp_w_pass = res_mp_wrong.status_code == 200 and res_mp_wrong.json()["correct"] == False
        test_results.append(("Evaluation: Match Pairs (Incorrect Pairing)", mp_w_pass))

        client.post("/api/users/me/hearts/refill")

        # 8. Answer Submission — Fill in the Blank (Exercise 21 in Lesson 5)
        res_fib_correct = client.post("/api/lessons/5/submit", json={"exercise_id": 21, "answer": "이에요"})
        fib_c_pass = res_fib_correct.status_code == 200 and res_fib_correct.json()["correct"] == True
        test_results.append(("Evaluation: Fill in Blank (Correct)", fib_c_pass))

        res_fib_wrong = client.post("/api/lessons/5/submit", json={"exercise_id": 21, "answer": "예요"})
        fib_w_pass = res_fib_wrong.status_code == 200 and res_fib_wrong.json()["correct"] == False
        test_results.append(("Evaluation: Fill in Blank (Incorrect)", fib_w_pass))

        client.post("/api/users/me/hearts/refill")

        # 9. Answer Submission — Type Answer (Exercise 24 in Lesson 5)
        res_type_primary = client.post("/api/lessons/5/submit", json={"exercise_id": 24, "answer": "I am a student"})
        type_p_pass = res_type_primary.status_code == 200 and res_type_primary.json()["correct"] == True
        test_results.append(("Evaluation: Type Answer (Primary Correct Answer)", type_p_pass))

        res_type_alt = client.post("/api/lessons/5/submit", json={"exercise_id": 24, "answer": "I'm a student"})
        type_a_pass = res_type_alt.status_code == 200 and res_type_alt.json()["correct"] == True
        test_results.append(("Evaluation: Type Answer (Accepted Alternative)", type_a_pass))

        res_type_wrong = client.post("/api/lessons/5/submit", json={"exercise_id": 24, "answer": "I am a doctor"})
        type_w_pass = res_type_wrong.status_code == 200 and res_type_wrong.json()["correct"] == False
        test_results.append(("Evaluation: Type Answer (Incorrect)", type_w_pass))

        client.post("/api/users/me/hearts/refill")

        # 10. Normalization Tests
        res_norm = client.post("/api/lessons/5/submit", json={"exercise_id": 24, "answer": "   i   AM   a   StUdEnT   "})
        norm_pass = res_norm.status_code == 200 and res_norm.json()["correct"] == True
        test_results.append(("Normalization: Whitespace & Casing Normalization", norm_pass))

        # 11. Cross-Lesson Exercise Protection
        res_cross = client.post("/api/lessons/1/submit", json={"exercise_id": 24, "answer": "I am a student"})
        cross_pass = res_cross.status_code == 400
        test_results.append(("Security: Cross-Lesson Exercise Protection (Exercise 24 under Lesson 1 -> 400)", cross_pass))

    finally:
        restore_db()

    # Display Test Results Summary Table
    print("\n--- TEST SUMMARY TABLE ---")
    all_passed = True
    for name, passed in test_results:
        status_str = "PASS" if passed else "FAIL"
        if not passed:
            all_passed = False
        print(f"[{status_str}] {name}")

    if all_passed:
        print("\n=== ALL STAGE 4B LESSON API & EVALUATION CHECKS PASSED ===")
    else:
        print("\n=== STAGE 4B VERIFICATION FAILED ===")
        sys.exit(1)

if __name__ == "__main__":
    verify_lesson_api()
