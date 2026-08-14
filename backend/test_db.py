#!/usr/bin/env python
"""Quick test to verify KO-BEGINNER course exists in database"""
import sqlite3

conn = sqlite3.connect('duolingo.db')
cursor = conn.cursor()

# Check KO-BEGINNER course
cursor.execute('SELECT id, code, title FROM course WHERE code = ?', ('KO-BEGINNER',))
course = cursor.fetchone()

if course:
    print(f"✓ KO-BEGINNER EXISTS: ID={course[0]}, Code={course[1]}, Title={course[2]}")
else:
    print("✗ KO-BEGINNER NOT FOUND")

# Count units, skills, lessons
cursor.execute('SELECT COUNT(*) FROM unit')
units = cursor.fetchone()[0]
print(f"Units: {units}")

cursor.execute('SELECT COUNT(*) FROM skill')
skills = cursor.fetchone()[0]
print(f"Skills: {skills}")

cursor.execute('SELECT COUNT(*) FROM lesson')
lessons = cursor.fetchone()[0]
print(f"Lessons: {lessons}")

cursor.execute('SELECT COUNT(*) FROM exercise')
exercises = cursor.fetchone()[0]
print(f"Exercises: {exercises}")

conn.close()
print("\n✓ DATABASE VERIFICATION COMPLETE")
