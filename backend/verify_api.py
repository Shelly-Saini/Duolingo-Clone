import sys
from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal
from app.models import Course, Unit, Skill, Lesson, Exercise, User, Achievement, UserSkillProgress
from app.routers.courses import calculate_skill_status_and_progress

client = TestClient(app)

def verify_api():
    print("=== STAGE 4A: REST API & ALGORITHM VERIFICATION ===")
    
    # -------------------------------------------------------------
    # 1. VERIFY ENDPOINTS WITH FASTAPI TESTCLIENT
    # -------------------------------------------------------------
    print("\n--- Endpoint Verification ---")
    
    # Test GET /
    res_root = client.get("/")
    assert res_root.status_code == 200, f"GET / failed with status {res_root.status_code}"
    print("[OK] GET / -> 200 OK")

    # Test GET /api/health
    res_health = client.get("/api/health")
    assert res_health.status_code == 200, f"GET /api/health failed with status {res_health.status_code}"
    print("[OK] GET /api/health -> 200 OK")

    # Test GET /docs
    res_docs = client.get("/docs")
    assert res_docs.status_code == 200, f"GET /docs failed with status {res_docs.status_code}"
    print("[OK] GET /docs -> 200 OK")

    # Test GET /api/courses
    res_courses = client.get("/api/courses")
    assert res_courses.status_code == 200, f"GET /api/courses failed: {res_courses.status_code}"
    courses_data = res_courses.json()
    assert len(courses_data) >= 1, "No courses returned!"
    assert any(c["code"] == "KO-BEGINNER" for c in courses_data), "KO-BEGINNER course missing!"
    print(f"[OK] GET /api/courses -> 200 OK (Found {len(courses_data)} active course: {courses_data[0]['title']})")

    # Test GET /api/courses/KO-BEGINNER/path
    res_path = client.get("/api/courses/KO-BEGINNER/path")
    assert res_path.status_code == 200, f"GET /api/courses/KO-BEGINNER/path failed: {res_path.status_code}"
    path_data = res_path.json()
    assert path_data["code"] == "KO-BEGINNER", "Wrong course code!"
    assert len(path_data["units"]) == 3, f"Expected 3 units, got {len(path_data['units'])}"
    
    total_skills = sum(len(u["skills"]) for u in path_data["units"])
    assert total_skills == 9, f"Expected 9 skills in path, got {total_skills}"
    print(f"[OK] GET /api/courses/KO-BEGINNER/path -> 200 OK (Units: {len(path_data['units'])}, Total Skills: {total_skills})")

    # Verify seeded demo learner progression states
    skills_flattened = []
    for u in path_data["units"]:
        skills_flattened.extend(u["skills"])
    
    # Skill 1 (Hangul Basics): COMPLETED
    s1 = skills_flattened[0]
    assert s1["title"] == "Hangul Basics"
    assert s1["status"] == "COMPLETED"
    assert s1["is_completed"] == True
    assert s1["progress_percentage"] == 100.0
    print(f"[OK] Skill 1 ({s1['title']}) Status: {s1['status']} (100.0%)")

    # Skill 2 (Greetings): COMPLETED
    s2 = skills_flattened[1]
    assert s2["title"] == "Greetings"
    assert s2["status"] == "COMPLETED"
    assert s2["is_completed"] == True
    assert s2["progress_percentage"] == 100.0
    print(f"[OK] Skill 2 ({s2['title']}) Status: {s2['status']} (100.0%)")

    # Skill 3 (Introducing Yourself): IN_PROGRESS (50.0%)
    s3 = skills_flattened[2]
    assert s3["title"] == "Introducing Yourself"
    assert s3["status"] == "IN_PROGRESS"
    assert s3["lessons_completed"] == 1
    assert s3["total_lessons"] == 2
    assert s3["progress_percentage"] == 50.0
    print(f"[OK] Skill 3 ({s3['title']}) Status: {s3['status']} ({s3['lessons_completed']}/{s3['total_lessons']} lessons, {s3['progress_percentage']}%)")

    # Skills 4-9: LOCKED
    for i in range(3, 9):
        sk = skills_flattened[i]
        assert sk["status"] == "LOCKED", f"Skill {sk['title']} expected LOCKED, got {sk['status']}"
    print("[OK] Skills 4-9 Status: All verified LOCKED")

    # Test GET /api/courses/INVALID/path -> 404
    res_404 = client.get("/api/courses/INVALID-CODE/path")
    assert res_404.status_code == 404, f"Expected 404 for invalid course code, got {res_404.status_code}"
    print("[OK] GET /api/courses/INVALID-CODE/path -> 404 Not Found")

    # -------------------------------------------------------------
    # 2. LOGIC-LEVEL LOCK/UNLOCK ALGORITHM EDGE-CASE TESTS
    # -------------------------------------------------------------
    print("\n--- Logic-Level Lock/Unlock Algorithm Edge-Case Tests ---")

    # Mock Skill Objects
    mock_skill1 = Skill(id=101, title="Mock Skill 1", total_lessons=2, order_index=1)
    mock_skill2 = Skill(id=102, title="Mock Skill 2", total_lessons=2, order_index=2)
    mock_skill3 = Skill(id=103, title="Mock Skill 3", total_lessons=2, order_index=3)
    mock_all_skills = [mock_skill1, mock_skill2, mock_skill3]

    # CASE A: First skill has no progress -> AVAILABLE
    res_a = calculate_skill_status_and_progress(mock_skill1, {}, mock_all_skills)
    assert res_a.status == "AVAILABLE", f"Case A failed: expected AVAILABLE, got {res_a.status}"
    print("[OK] Case A (First skill, no progress) -> AVAILABLE")

    # CASE B: First skill completed -> COMPLETED
    prog_b = {101: UserSkillProgress(skill_id=101, lessons_completed=2, crown_level=1, is_completed=True)}
    res_b = calculate_skill_status_and_progress(mock_skill1, prog_b, mock_all_skills)
    assert res_b.status == "COMPLETED", f"Case B failed: expected COMPLETED, got {res_b.status}"
    print("[OK] Case B (First skill completed) -> COMPLETED")

    # CASE C: Second skill, first skill incomplete, second has no progress -> LOCKED
    prog_c = {101: UserSkillProgress(skill_id=101, lessons_completed=1, crown_level=0, is_completed=False)}
    res_c = calculate_skill_status_and_progress(mock_skill2, prog_c, mock_all_skills)
    assert res_c.status == "LOCKED", f"Case C failed: expected LOCKED, got {res_c.status}"
    print("[OK] Case C (Second skill, predecessor incomplete) -> LOCKED")

    # CASE D: Second skill, first skill completed, second has no progress -> AVAILABLE
    prog_d = {101: UserSkillProgress(skill_id=101, lessons_completed=2, crown_level=1, is_completed=True)}
    res_d = calculate_skill_status_and_progress(mock_skill2, prog_d, mock_all_skills)
    assert res_d.status == "AVAILABLE", f"Case D failed: expected AVAILABLE, got {res_d.status}"
    print("[OK] Case D (Second skill, predecessor completed, no progress) -> AVAILABLE")

    # CASE E: Second skill has partial progress -> IN_PROGRESS
    prog_e = {
        101: UserSkillProgress(skill_id=101, lessons_completed=2, crown_level=1, is_completed=True),
        102: UserSkillProgress(skill_id=102, lessons_completed=1, crown_level=0, is_completed=False)
    }
    res_e = calculate_skill_status_and_progress(mock_skill2, prog_e, mock_all_skills)
    assert res_e.status == "IN_PROGRESS", f"Case E failed: expected IN_PROGRESS, got {res_e.status}"
    print("[OK] Case E (Second skill partial progress) -> IN_PROGRESS (50.0%)")

    # CASE F: A later skill whose immediate predecessor is incomplete -> LOCKED
    prog_f = {101: UserSkillProgress(skill_id=101, lessons_completed=2, crown_level=1, is_completed=True)}
    res_f = calculate_skill_status_and_progress(mock_skill3, prog_f, mock_all_skills)
    assert res_f.status == "LOCKED", f"Case F failed: expected LOCKED, got {res_f.status}"
    print("[OK] Case F (Skill 3, predecessor Skill 2 incomplete) -> LOCKED")

    # CASE G: A later skill whose immediate predecessor is completed -> AVAILABLE
    prog_g = {
        101: UserSkillProgress(skill_id=101, lessons_completed=2, crown_level=1, is_completed=True),
        102: UserSkillProgress(skill_id=102, lessons_completed=2, crown_level=1, is_completed=True)
    }
    res_g = calculate_skill_status_and_progress(mock_skill3, prog_g, mock_all_skills)
    assert res_g.status == "AVAILABLE", f"Case G failed: expected AVAILABLE, got {res_g.status}"
    print("[OK] Case G (Skill 3, predecessor Skill 2 completed, no progress) -> AVAILABLE")

    # -------------------------------------------------------------
    # 3. DATABASE SAFETY CHECK
    # -------------------------------------------------------------
    print("\n--- Database Safety Verification ---")
    db = SessionLocal()
    try:
        cnt_courses = db.query(Course).count()
        cnt_units = db.query(Unit).count()
        cnt_skills = db.query(Skill).count()
        cnt_lessons = db.query(Lesson).count()
        cnt_exercises = db.query(Exercise).count()
        cnt_users = db.query(User).count()
        cnt_achievements = db.query(Achievement).count()

        assert cnt_courses == 1, f"Database mutated! Courses count: {cnt_courses}"
        assert cnt_units == 3, f"Database mutated! Units count: {cnt_units}"
        assert cnt_skills == 9, f"Database mutated! Skills count: {cnt_skills}"
        assert cnt_lessons == 18, f"Database mutated! Lessons count: {cnt_lessons}"
        assert cnt_exercises == 90, f"Database mutated! Exercises count: {cnt_exercises}"
        assert cnt_users == 5, f"Database mutated! Users count: {cnt_users}"
        assert cnt_achievements == 5, f"Database mutated! Achievements count: {cnt_achievements}"

        print(f"[OK] Database Safety Verified: All counts untouched (Courses: {cnt_courses}, Units: {cnt_units}, Skills: {cnt_skills}, Lessons: {cnt_lessons}, Exercises: {cnt_exercises}, Users: {cnt_users}, Achievements: {cnt_achievements}).")
    finally:
        db.close()

    print("\n=== ALL STAGE 4A API CHECKS & VERIFICATIONS PASSED ===")

if __name__ == "__main__":
    verify_api()
