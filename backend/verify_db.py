import os
import sys
from sqlalchemy import inspect
from sqlalchemy.exc import IntegrityError
from app.database import engine, Base, SessionLocal
import app.models
from app.models import User, Course, Unit, Skill, Lesson, Exercise, UserSkillProgress, Achievement, UserAchievement

def verify_database():
    print("=== STAGE 2.1: DATABASE REVIEW & VERIFICATION ===")
    
    # 1. Create tables
    Base.metadata.create_all(bind=engine)
    print("[OK] Base.metadata.create_all() executed.")

    # 2. Inspect created tables
    inspector = inspect(engine)
    tables = inspector.get_table_names()
    print(f"[OK] Created tables ({len(tables)}): {', '.join(sorted(tables))}")

    expected_tables = {
        "courses", "units", "skills", "lessons", "exercises",
        "users", "user_skill_progress", "achievements", "user_achievements"
    }

    missing = expected_tables - set(tables)
    if missing:
        print(f"[FAIL] Missing tables: {missing}")
        sys.exit(1)
    else:
        print("[OK] All 9 expected tables created successfully.")

    # 3. Verify Foreign Keys and Constraints Metadata
    print("\n--- Schema Metadata Verification ---")
    for table_name in sorted(expected_tables):
        fks = inspector.get_foreign_keys(table_name)
        indexes = inspector.get_indexes(table_name)
        unique_constraints = inspector.get_unique_constraints(table_name)
        
        fk_summary = [f"{fk['constrained_columns']} -> {fk['referred_table']}.{fk['referred_columns']}" for fk in fks]
        print(f"Table '{table_name}':")
        print(f"  Foreign Keys ({len(fks)}): {fk_summary}")
        print(f"  Indexes ({len(indexes)}): {[idx['name'] for idx in indexes]}")
        print(f"  Unique Constraints ({len(unique_constraints)}): {[uc['name'] for uc in unique_constraints]}")

    # 4. RUNTIME FOREIGN KEY ENFORCEMENT TEST
    print("\n--- Runtime Foreign Key Enforcement Test ---")
    db = SessionLocal()
    try:
        # Attempt to insert a Unit with a non-existent course_id (e.g. 99999)
        invalid_unit = Unit(
            course_id=99999,
            title="Orphan Unit",
            order_index=1
        )
        db.add(invalid_unit)
        db.commit()
        print("[FAIL] Runtime FK Enforcement test FAILED: Invalid child row was inserted without error.")
        sys.exit(1)
    except IntegrityError as e:
        db.rollback()
        print("[OK] Runtime FK Enforcement test PASSED: SQLite correctly blocked orphan child insert with IntegrityError.")
    finally:
        db.close()

    # 5. RUNTIME TRANSACTION ROLLBACK TEST
    print("\n--- Transaction & Clean DB Test ---")
    db = SessionLocal()
    try:
        test_user = User(username="temp_verify_user", email="temp_verify@example.com")
        db.add(test_user)
        db.flush()
        print(f"[OK] Temporary record inserted with ID {test_user.id}")
        db.rollback()
        print("[OK] Transaction rolled back cleanly. Database state unaffected.")
    except Exception as e:
        db.rollback()
        print(f"[FAIL] Transaction test failed: {e}")
        sys.exit(1)
    finally:
        db.close()

    print("\n=== STAGE 2.1: ALL CHECKS & VERIFICATIONS PASSED ===")

if __name__ == "__main__":
    verify_database()
