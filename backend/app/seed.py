import os
import sys
from datetime import datetime, date
from sqlalchemy.orm import Session
from app.database import engine, SessionLocal, Base
from app.models import (
    Course, Unit, Skill, Lesson, Exercise,
    User, UserSkillProgress, Achievement, UserAchievement
)

def seed_database():
    """
    Idempotent database seeding script for the Korean for Beginners course,
    demo learner, demo leaderboard users, and initial achievements.
    """
    print("=== STAGE 3: SEEDING DATABASE ===")
    
    # Ensure tables exist
    Base.metadata.create_all(bind=engine)
    
    db: Session = SessionLocal()
    try:
        # Idempotency check: If KO-BEGINNER course already exists, clean up existing seeded records
        existing_course = db.query(Course).filter(Course.code == "KO-BEGINNER").first()
        if existing_course:
            print("[INFO] Existing 'KO-BEGINNER' course found. Cleaning up existing seed data for re-seeding...")
            db.delete(existing_course)
            db.flush()
        
        # Clean up existing seeded users & achievements to ensure idempotency
        demo_usernames = ["demo_learner", "seoulstar", "minji_demo", "hanul_demo", "jiyoon_demo"]
        db.query(User).filter(User.username.in_(demo_usernames)).delete(synchronize_session=False)
        db.query(Achievement).delete(synchronize_session=False)
        db.flush()
        
        # -------------------------------------------------------------
        # 1. CREATE COURSE
        # -------------------------------------------------------------
        course = Course(
            title="Korean for Beginners",
            code="KO-BEGINNER",
            description="Master Korean Hangul, basic greetings, self-introductions, food, family, and daily conversations!",
            flag_icon="🇰🇷",
            is_active=True
        )
        db.add(course)
        db.flush()
        print(f"[OK] Created Course: '{course.title}' (ID: {course.id})")

        # -------------------------------------------------------------
        # 2. CREATE UNITS & SKILLS & LESSONS & EXERCISES
        # -------------------------------------------------------------
        units_data = [
            {
                "title": "First Steps",
                "description": "Learn Hangul recognition, basic greetings, and how to introduce yourself.",
                "order_index": 1,
                "color": "#58cc02",
                "skills": [
                    {
                        "title": "Hangul Basics",
                        "icon": "hangul",
                        "order_index": 1,
                        "lessons": [
                            {
                                "title": "Vowels & Sound Recognition",
                                "order_index": 1,
                                "xp_reward": 10,
                                "exercises": [
                                    {
                                        "type": "multiple_choice",
                                        "prompt": "Which sound does the Korean vowel '아' make?",
                                        "content": {"options": ["ah", "ee", "oh", "oo"]},
                                        "correct_answer": "ah",
                                        "order_index": 1
                                    },
                                    {
                                        "type": "multiple_choice",
                                        "prompt": "Which Hangul letter represents the sound 'ee'?",
                                        "content": {"options": ["이", "아", "오", "우"]},
                                        "correct_answer": "이",
                                        "order_index": 2
                                    },
                                    {
                                        "type": "multiple_choice",
                                        "prompt": "What is the sound of the vowel '우'?",
                                        "content": {"options": ["oo", "ah", "eh", "eo"]},
                                        "correct_answer": "oo",
                                        "order_index": 3
                                    },
                                    {
                                        "type": "match_pairs",
                                        "prompt": "Match the Hangul vowels with their correct sounds.",
                                        "content": {"pairs": [{"left": "아", "right": "ah"}, {"left": "이", "right": "ee"}, {"left": "오", "right": "oh"}]},
                                        "correct_answer": "아:ah,이:ee,오:oh",
                                        "order_index": 4
                                    },
                                    {
                                        "type": "match_pairs",
                                        "prompt": "Match the Korean vowels with their romanized sounds.",
                                        "content": {"pairs": [{"left": "우", "right": "oo"}, {"left": "어", "right": "eo"}, {"left": "으", "right": "eu"}]},
                                        "correct_answer": "우:oo,어:eo,으:eu",
                                        "order_index": 5
                                    }
                                ]
                            },
                            {
                                "title": "Basic Word Recognition",
                                "order_index": 2,
                                "xp_reward": 10,
                                "exercises": [
                                    {
                                        "type": "multiple_choice",
                                        "prompt": "What does '물' (mul) mean in English?",
                                        "content": {"options": ["Water", "Rice", "Friend", "Student"]},
                                        "correct_answer": "Water",
                                        "order_index": 1
                                    },
                                    {
                                        "type": "multiple_choice",
                                        "prompt": "Which Korean word means 'Rice / Meal'?",
                                        "content": {"options": ["밥", "물", "친구", "빵"]},
                                        "correct_answer": "밥",
                                        "order_index": 2
                                    },
                                    {
                                        "type": "multiple_choice",
                                        "prompt": "What does '친구' (chingu) mean?",
                                        "content": {"options": ["Friend", "Student", "Teacher", "Water"]},
                                        "correct_answer": "Friend",
                                        "order_index": 3
                                    },
                                    {
                                        "type": "match_pairs",
                                        "prompt": "Match the Korean words to their English translations.",
                                        "content": {"pairs": [{"left": "물", "right": "Water"}, {"left": "밥", "right": "Rice"}, {"left": "친구", "right": "Friend"}]},
                                        "correct_answer": "물:Water,밥:Rice,친구:Friend",
                                        "order_index": 4
                                    },
                                    {
                                        "type": "match_pairs",
                                        "prompt": "Match the Korean words to their meanings.",
                                        "content": {"pairs": [{"left": "학생", "right": "Student"}, {"left": "빵", "right": "Bread"}, {"left": "집", "right": "Home"}]},
                                        "correct_answer": "학생:Student,빵:Bread,집:Home",
                                        "order_index": 5
                                    }
                                ]
                            }
                        ]
                    },
                    {
                        "title": "Greetings",
                        "icon": "greetings",
                        "order_index": 2,
                        "lessons": [
                            {
                                "title": "Hello & Goodbye",
                                "order_index": 1,
                                "xp_reward": 10,
                                "exercises": [
                                    {
                                        "type": "multiple_choice",
                                        "prompt": "What does '안녕하세요' mean?",
                                        "content": {"options": ["Hello", "Thank you", "Goodbye", "Yes"]},
                                        "correct_answer": "Hello",
                                        "order_index": 1
                                    },
                                    {
                                        "type": "multiple_choice",
                                        "prompt": "Which phrase means 'Hello' in Korean?",
                                        "content": {"options": ["안녕하세요", "감사합니다", "안녕히 가세요", "아니요"]},
                                        "correct_answer": "안녕하세요",
                                        "order_index": 2
                                    },
                                    {
                                        "type": "translate",
                                        "prompt": "Translate the Korean expression: '안녕하세요'",
                                        "content": {"word_bank": ["Hello", "Thank you", "Goodbye", "Yes"], "target_sentence": "안녕하세요"},
                                        "correct_answer": "Hello",
                                        "order_index": 3
                                    },
                                    {
                                        "type": "translate",
                                        "prompt": "Translate: '안녕히 가세요'",
                                        "content": {"word_bank": ["Goodbye", "Hello", "Thank you", "Please"], "target_sentence": "안녕히 가세요"},
                                        "correct_answer": "Goodbye",
                                        "order_index": 4
                                    },
                                    {
                                        "type": "translate",
                                        "prompt": "Translate the casual greeting: '안녕'",
                                        "content": {"word_bank": ["Hi", "Bye", "No", "Thanks"], "target_sentence": "안녕"},
                                        "correct_answer": "Hi",
                                        "order_index": 5
                                    }
                                ]
                            },
                            {
                                "title": "Thanks & Politeness",
                                "order_index": 2,
                                "xp_reward": 10,
                                "exercises": [
                                    {
                                        "type": "multiple_choice",
                                        "prompt": "What does '감사합니다' mean?",
                                        "content": {"options": ["Thank you", "Hello", "Goodbye", "Sorry"]},
                                        "correct_answer": "Thank you",
                                        "order_index": 1
                                    },
                                    {
                                        "type": "multiple_choice",
                                        "prompt": "Which Korean word means 'Yes'?",
                                        "content": {"options": ["네", "아니요", "안녕", "물"]},
                                        "correct_answer": "네",
                                        "order_index": 2
                                    },
                                    {
                                        "type": "translate",
                                        "prompt": "Translate: '감사합니다'",
                                        "content": {"word_bank": ["Thank", "you", "Hello", "Yes"], "target_sentence": "감사합니다"},
                                        "correct_answer": "Thank you",
                                        "order_index": 3
                                    },
                                    {
                                        "type": "translate",
                                        "prompt": "Translate the affirmative response: '네'",
                                        "content": {"word_bank": ["Yes", "No", "Thanks", "Hi"], "target_sentence": "네"},
                                        "correct_answer": "Yes",
                                        "order_index": 4
                                    },
                                    {
                                        "type": "translate",
                                        "prompt": "Translate the negative response: '아니요'",
                                        "content": {"word_bank": ["No", "Yes", "Please", "Hello"], "target_sentence": "아니요"},
                                        "correct_answer": "No",
                                        "order_index": 5
                                    }
                                ]
                            }
                        ]
                    },
                    {
                        "title": "Introducing Yourself",
                        "icon": "profile",
                        "order_index": 3,
                        "lessons": [
                            {
                                "title": "Occupations & Identity",
                                "order_index": 1,
                                "xp_reward": 10,
                                "exercises": [
                                    {
                                        "type": "fill_in_blank",
                                        "prompt": "Complete the sentence for 'I am a student': '저는 학생___.'",
                                        "content": {"sentence_with_blank": "저는 학생___.", "hint": "am (after consonant)"},
                                        "correct_answer": "이에요",
                                        "order_index": 1
                                    },
                                    {
                                        "type": "fill_in_blank",
                                        "prompt": "Complete the sentence for 'I am a teacher': '저는 선생님___.'",
                                        "content": {"sentence_with_blank": "저는 선생님___.", "hint": "am (after consonant)"},
                                        "correct_answer": "이에요",
                                        "order_index": 2
                                    },
                                    {
                                        "type": "fill_in_blank",
                                        "prompt": "Complete: '저는 의사___.' (I am a doctor)",
                                        "content": {"sentence_with_blank": "저는 의사___.", "hint": "am (after vowel)"},
                                        "correct_answer": "예요",
                                        "order_index": 3
                                    },
                                    {
                                        "type": "type_answer",
                                        "prompt": "Type the English meaning of '저는 학생이에요.'",
                                        "content": {"accepted_alternatives": ["I am a student.", "I'm a student"]},
                                        "correct_answer": "I am a student",
                                        "order_index": 4
                                    },
                                    {
                                        "type": "type_answer",
                                        "prompt": "Type the English meaning of '학생'",
                                        "content": {"accepted_alternatives": ["student", "a student"]},
                                        "correct_answer": "Student",
                                        "order_index": 5
                                    }
                                ]
                            },
                            {
                                "title": "Names & Greetings",
                                "order_index": 2,
                                "xp_reward": 10,
                                "exercises": [
                                    {
                                        "type": "fill_in_blank",
                                        "prompt": "Complete: '제 ___은 지민이에요.' (My name is Jimin)",
                                        "content": {"sentence_with_blank": "제 ___은 지민이에요.", "hint": "name"},
                                        "correct_answer": "이름",
                                        "order_index": 1
                                    },
                                    {
                                        "type": "fill_in_blank",
                                        "prompt": "Complete: '제 이름은 민수___.' (My name is Minsu)",
                                        "content": {"sentence_with_blank": "제 이름은 민수___.", "hint": "is (after vowel)"},
                                        "correct_answer": "예요",
                                        "order_index": 2
                                    },
                                    {
                                        "type": "fill_in_blank",
                                        "prompt": "Complete: '반갑습니다, 저는 ___이에요.' (Nice to meet you, I am a student)",
                                        "content": {"sentence_with_blank": "반갑습니다, 저는 ___이에요.", "hint": "student"},
                                        "correct_answer": "학생",
                                        "order_index": 3
                                    },
                                    {
                                        "type": "type_answer",
                                        "prompt": "Type the English meaning of '반갑습니다.'",
                                        "content": {"accepted_alternatives": ["Nice to meet you.", "Pleased to meet you"]},
                                        "correct_answer": "Nice to meet you",
                                        "order_index": 4
                                    },
                                    {
                                        "type": "type_answer",
                                        "prompt": "Type the English meaning of '이름'",
                                        "content": {"accepted_alternatives": ["name"]},
                                        "correct_answer": "Name",
                                        "order_index": 5
                                    }
                                ]
                            }
                        ]
                    }
                ]
            },
            {
                "title": "Everyday Korean",
                "description": "Learn numbers, food & drinks, and family terms.",
                "order_index": 2,
                "color": "#ce82ff",
                "skills": [
                    {
                        "title": "Numbers",
                        "icon": "numbers",
                        "order_index": 1,
                        "lessons": [
                            {
                                "title": "Native Numbers 1-3",
                                "order_index": 1,
                                "xp_reward": 10,
                                "exercises": [
                                    {
                                        "type": "multiple_choice",
                                        "prompt": "What is the Native Korean word for 'One' (1)?",
                                        "content": {"options": ["하나", "둘", "셋", "넷"]},
                                        "correct_answer": "하나",
                                        "order_index": 1
                                    },
                                    {
                                        "type": "multiple_choice",
                                        "prompt": "What is '둘' (dul) in English?",
                                        "content": {"options": ["Two", "One", "Three", "Four"]},
                                        "correct_answer": "Two",
                                        "order_index": 2
                                    },
                                    {
                                        "type": "multiple_choice",
                                        "prompt": "Which Korean word means 'Three' (3)?",
                                        "content": {"options": ["셋", "하나", "둘", "다섯"]},
                                        "correct_answer": "셋",
                                        "order_index": 3
                                    },
                                    {
                                        "type": "type_answer",
                                        "prompt": "Type the English number for '하나'",
                                        "content": {"accepted_alternatives": ["1", "one"]},
                                        "correct_answer": "One",
                                        "order_index": 4
                                    },
                                    {
                                        "type": "type_answer",
                                        "prompt": "Type the English number for '둘'",
                                        "content": {"accepted_alternatives": ["2", "two"]},
                                        "correct_answer": "Two",
                                        "order_index": 5
                                    }
                                ]
                            },
                            {
                                "title": "Native Numbers 4-5",
                                "order_index": 2,
                                "xp_reward": 10,
                                "exercises": [
                                    {
                                        "type": "multiple_choice",
                                        "prompt": "What is the Native Korean word for 'Four' (4)?",
                                        "content": {"options": ["넷", "셋", "다섯", "하나"]},
                                        "correct_answer": "넷",
                                        "order_index": 1
                                    },
                                    {
                                        "type": "multiple_choice",
                                        "prompt": "What is '다섯' (daseot) in English?",
                                        "content": {"options": ["Five", "Four", "Three", "Two"]},
                                        "correct_answer": "Five",
                                        "order_index": 2
                                    },
                                    {
                                        "type": "multiple_choice",
                                        "prompt": "What does the count '하나, 둘, 셋' mean?",
                                        "content": {"options": ["1, 2, 3", "2, 3, 4", "3, 4, 5", "1, 3, 5"]},
                                        "correct_answer": "1, 2, 3",
                                        "order_index": 3
                                    },
                                    {
                                        "type": "type_answer",
                                        "prompt": "Type the English number for '셋'",
                                        "content": {"accepted_alternatives": ["3", "three"]},
                                        "correct_answer": "Three",
                                        "order_index": 4
                                    },
                                    {
                                        "type": "type_answer",
                                        "prompt": "Type the English number for '다섯'",
                                        "content": {"accepted_alternatives": ["5", "five"]},
                                        "correct_answer": "Five",
                                        "order_index": 5
                                    }
                                ]
                            }
                        ]
                    },
                    {
                        "title": "Food & Drinks",
                        "icon": "food",
                        "order_index": 2,
                        "lessons": [
                            {
                                "title": "Popular Foods",
                                "order_index": 1,
                                "xp_reward": 10,
                                "exercises": [
                                    {
                                        "type": "translate",
                                        "prompt": "Translate: '밥을 먹어요.'",
                                        "content": {"word_bank": ["I", "eat", "rice", "bread", "water"], "target_sentence": "밥을 먹어요."},
                                        "correct_answer": "I eat rice",
                                        "order_index": 1
                                    },
                                    {
                                        "type": "translate",
                                        "prompt": "Translate: '빵을 먹어요.'",
                                        "content": {"word_bank": ["I", "eat", "bread", "kimchi", "rice"], "target_sentence": "빵을 먹어요."},
                                        "correct_answer": "I eat bread",
                                        "order_index": 2
                                    },
                                    {
                                        "type": "translate",
                                        "prompt": "Translate: '김치를 먹어요.'",
                                        "content": {"word_bank": ["I", "eat", "kimchi", "soup", "rice"], "target_sentence": "김치를 먹어요."},
                                        "correct_answer": "I eat kimchi",
                                        "order_index": 3
                                    },
                                    {
                                        "type": "match_pairs",
                                        "prompt": "Match the Korean food terms to English.",
                                        "content": {"pairs": [{"left": "밥", "right": "Rice"}, {"left": "빵", "right": "Bread"}, {"left": "김치", "right": "Kimchi"}]},
                                        "correct_answer": "밥:Rice,빵:Bread,김치:Kimchi",
                                        "order_index": 4
                                    },
                                    {
                                        "type": "match_pairs",
                                        "prompt": "Match the Korean food verbs and nouns.",
                                        "content": {"pairs": [{"left": "먹어요", "right": "Eat"}, {"left": "맛있어요", "right": "Delicious"}, {"left": "음식", "right": "Food"}]},
                                        "correct_answer": "먹어요:Eat,맛있어요:Delicious,음식:Food",
                                        "order_index": 5
                                    }
                                ]
                            },
                            {
                                "title": "Beverages & Drinks",
                                "order_index": 2,
                                "xp_reward": 10,
                                "exercises": [
                                    {
                                        "type": "translate",
                                        "prompt": "Translate: '물을 마셔요.'",
                                        "content": {"word_bank": ["I", "drink", "water", "coffee", "milk"], "target_sentence": "물을 마셔요."},
                                        "correct_answer": "I drink water",
                                        "order_index": 1
                                    },
                                    {
                                        "type": "translate",
                                        "prompt": "Translate: '커피를 마셔요.'",
                                        "content": {"word_bank": ["I", "drink", "coffee", "tea", "water"], "target_sentence": "커피를 마셔요."},
                                        "correct_answer": "I drink coffee",
                                        "order_index": 2
                                    },
                                    {
                                        "type": "translate",
                                        "prompt": "Translate: '우유를 마셔요.'",
                                        "content": {"word_bank": ["I", "drink", "milk", "tea", "coffee"], "target_sentence": "우유를 마셔요."},
                                        "correct_answer": "I drink milk",
                                        "order_index": 3
                                    },
                                    {
                                        "type": "match_pairs",
                                        "prompt": "Match the Korean drinks to English.",
                                        "content": {"pairs": [{"left": "물", "right": "Water"}, {"left": "커피", "right": "Coffee"}, {"left": "우유", "right": "Milk"}]},
                                        "correct_answer": "물:Water,커피:Coffee,우유:Milk",
                                        "order_index": 4
                                    },
                                    {
                                        "type": "match_pairs",
                                        "prompt": "Match the drink vocabulary.",
                                        "content": {"pairs": [{"left": "차", "right": "Tea"}, {"left": "마셔요", "right": "Drink"}, {"left": "주스", "right": "Juice"}]},
                                        "correct_answer": "차:Tea,마셔요:Drink,주스:Juice",
                                        "order_index": 5
                                    }
                                ]
                            }
                        ]
                    },
                    {
                        "title": "Family",
                        "icon": "family",
                        "order_index": 3,
                        "lessons": [
                            {
                                "title": "Mom & Dad",
                                "order_index": 1,
                                "xp_reward": 10,
                                "exercises": [
                                    {
                                        "type": "fill_in_blank",
                                        "prompt": "Complete: '우리 ___예요.' (This is my mom.)",
                                        "content": {"sentence_with_blank": "우리 ___예요.", "hint": "mom"},
                                        "correct_answer": "엄마",
                                        "order_index": 1
                                    },
                                    {
                                        "type": "fill_in_blank",
                                        "prompt": "Complete: '우리 ___예요.' (This is my dad.)",
                                        "content": {"sentence_with_blank": "우리 ___예요.", "hint": "dad"},
                                        "correct_answer": "아빠",
                                        "order_index": 2
                                    },
                                    {
                                        "type": "fill_in_blank",
                                        "prompt": "Complete: '___이에요.' (It is family.)",
                                        "content": {"sentence_with_blank": "___이에요.", "hint": "family"},
                                        "correct_answer": "가족",
                                        "order_index": 3
                                    },
                                    {
                                        "type": "match_pairs",
                                        "prompt": "Match family terms.",
                                        "content": {"pairs": [{"left": "엄마", "right": "Mom"}, {"left": "아빠", "right": "Dad"}, {"left": "가족", "right": "Family"}]},
                                        "correct_answer": "엄마:Mom,아빠:Dad,가족:Family",
                                        "order_index": 4
                                    },
                                    {
                                        "type": "match_pairs",
                                        "prompt": "Match formal family terms.",
                                        "content": {"pairs": [{"left": "어머니", "right": "Mother"}, {"left": "아버지", "right": "Father"}, {"left": "친구", "right": "Friend"}]},
                                        "correct_answer": "어머니:Mother,아버지:Father,친구:Friend",
                                        "order_index": 5
                                    }
                                ]
                            },
                            {
                                "title": "Parents & Relatives",
                                "order_index": 2,
                                "xp_reward": 10,
                                "exercises": [
                                    {
                                        "type": "fill_in_blank",
                                        "prompt": "Complete: '제 ___예요.' (This is my friend.)",
                                        "content": {"sentence_with_blank": "제 ___예요.", "hint": "friend"},
                                        "correct_answer": "친구",
                                        "order_index": 1
                                    },
                                    {
                                        "type": "fill_in_blank",
                                        "prompt": "Complete: '___와 아빠' (Mom and Dad)",
                                        "content": {"sentence_with_blank": "___와 아빠", "hint": "mom"},
                                        "correct_answer": "엄마",
                                        "order_index": 2
                                    },
                                    {
                                        "type": "fill_in_blank",
                                        "prompt": "Complete: '좋은 ___' (Good friend)",
                                        "content": {"sentence_with_blank": "좋은 ___", "hint": "friend"},
                                        "correct_answer": "친구",
                                        "order_index": 3
                                    },
                                    {
                                        "type": "match_pairs",
                                        "prompt": "Match sibling terms.",
                                        "content": {"pairs": [{"left": "형", "right": "Older brother"}, {"left": "누나", "right": "Older sister"}, {"left": "동생", "right": "Younger sibling"}]},
                                        "correct_answer": "형:Older brother,누나:Older sister,동생:Younger sibling",
                                        "order_index": 4
                                    },
                                    {
                                        "type": "match_pairs",
                                        "prompt": "Match family words.",
                                        "content": {"pairs": [{"left": "우리", "right": "Our / My"}, {"left": "집", "right": "Home"}, {"left": "사람", "right": "Person"}]},
                                        "correct_answer": "우리:Our / My,집:Home,사람:Person",
                                        "order_index": 5
                                    }
                                ]
                            }
                        ]
                    }
                ]
            },
            {
                "title": "Simple Conversations",
                "description": "Learn daily activities, places, and basic questions.",
                "order_index": 3,
                "color": "#00cd9c",
                "skills": [
                    {
                        "title": "Daily Activities",
                        "icon": "activities",
                        "order_index": 1,
                        "lessons": [
                            {
                                "title": "Eating & Drinking",
                                "order_index": 1,
                                "xp_reward": 10,
                                "exercises": [
                                    {
                                        "type": "translate",
                                        "prompt": "Translate: '밥을 먹어요.'",
                                        "content": {"word_bank": ["I", "eat", "a", "meal", "drink"], "target_sentence": "밥을 먹어요."},
                                        "correct_answer": "I eat a meal",
                                        "order_index": 1
                                    },
                                    {
                                        "type": "translate",
                                        "prompt": "Translate: '물을 마셔요.'",
                                        "content": {"word_bank": ["I", "drink", "water", "eat", "juice"], "target_sentence": "물을 마셔요."},
                                        "correct_answer": "I drink water",
                                        "order_index": 2
                                    },
                                    {
                                        "type": "translate",
                                        "prompt": "Translate: '사과를 먹어요.'",
                                        "content": {"word_bank": ["I", "eat", "an", "apple", "bread"], "target_sentence": "사과를 먹어요."},
                                        "correct_answer": "I eat an apple",
                                        "order_index": 3
                                    },
                                    {
                                        "type": "multiple_choice",
                                        "prompt": "What does the verb '먹어요' mean?",
                                        "content": {"options": ["Eat", "Drink", "Sleep", "Study"]},
                                        "correct_answer": "Eat",
                                        "order_index": 4
                                    },
                                    {
                                        "type": "multiple_choice",
                                        "prompt": "What does the verb '마셔요' mean?",
                                        "content": {"options": ["Drink", "Eat", "Go", "Come"]},
                                        "correct_answer": "Drink",
                                        "order_index": 5
                                    }
                                ]
                            },
                            {
                                "title": "Going & Studying",
                                "order_index": 2,
                                "xp_reward": 10,
                                "exercises": [
                                    {
                                        "type": "translate",
                                        "prompt": "Translate: '공부해요.'",
                                        "content": {"word_bank": ["I", "study", "sleep", "eat", "go"], "target_sentence": "공부해요."},
                                        "correct_answer": "I study",
                                        "order_index": 1
                                    },
                                    {
                                        "type": "translate",
                                        "prompt": "Translate: '학교에 가요.'",
                                        "content": {"word_bank": ["I", "go", "to", "school", "home"], "target_sentence": "학교에 가요."},
                                        "correct_answer": "I go to school",
                                        "order_index": 2
                                    },
                                    {
                                        "type": "translate",
                                        "prompt": "Translate: '집에 가요.'",
                                        "content": {"word_bank": ["I", "go", "home", "to", "school"], "target_sentence": "집에 가요."},
                                        "correct_answer": "I go home",
                                        "order_index": 3
                                    },
                                    {
                                        "type": "multiple_choice",
                                        "prompt": "What does the verb '가요' mean?",
                                        "content": {"options": ["Go", "Come", "Sleep", "Study"]},
                                        "correct_answer": "Go",
                                        "order_index": 4
                                    },
                                    {
                                        "type": "multiple_choice",
                                        "prompt": "What does '자요' mean?",
                                        "content": {"options": ["Sleep", "Study", "Eat", "Drink"]},
                                        "correct_answer": "Sleep",
                                        "order_index": 5
                                    }
                                ]
                            }
                        ]
                    },
                    {
                        "title": "Places",
                        "icon": "places",
                        "order_index": 2,
                        "lessons": [
                            {
                                "title": "School & Home",
                                "order_index": 1,
                                "xp_reward": 10,
                                "exercises": [
                                    {
                                        "type": "match_pairs",
                                        "prompt": "Match place names to English.",
                                        "content": {"pairs": [{"left": "학교", "right": "School"}, {"left": "집", "right": "Home"}, {"left": "가요", "right": "Go"}]},
                                        "correct_answer": "학교:School,집:Home,가요:Go",
                                        "order_index": 1
                                    },
                                    {
                                        "type": "match_pairs",
                                        "prompt": "Match public places.",
                                        "content": {"pairs": [{"left": "식당", "right": "Restaurant"}, {"left": "카페", "right": "Cafe"}, {"left": "공원", "right": "Park"}]},
                                        "correct_answer": "식당:Restaurant,카페:Cafe,공원:Park",
                                        "order_index": 2
                                    },
                                    {
                                        "type": "match_pairs",
                                        "prompt": "Match city locations.",
                                        "content": {"pairs": [{"left": "병원", "right": "Hospital"}, {"left": "약국", "right": "Pharmacy"}, {"left": "은행", "right": "Bank"}]},
                                        "correct_answer": "병원:Hospital,약국:Pharmacy,은행:Bank",
                                        "order_index": 3
                                    },
                                    {
                                        "type": "fill_in_blank",
                                        "prompt": "Complete: '___에 가요.' (I go to school.)",
                                        "content": {"sentence_with_blank": "___에 가요.", "hint": "school"},
                                        "correct_answer": "학교",
                                        "order_index": 4
                                    },
                                    {
                                        "type": "fill_in_blank",
                                        "prompt": "Complete: '___에 있어요.' (I am at home.)",
                                        "content": {"sentence_with_blank": "___에 있어요.", "hint": "home"},
                                        "correct_answer": "집",
                                        "order_index": 5
                                    }
                                ]
                            },
                            {
                                "title": "Cafes & Parks",
                                "order_index": 2,
                                "xp_reward": 10,
                                "exercises": [
                                    {
                                        "type": "match_pairs",
                                        "prompt": "Match location phrases.",
                                        "content": {"pairs": [{"left": "카페에서", "right": "At the cafe"}, {"left": "공원에서", "right": "At the park"}, {"left": "집에서", "right": "At home"}]},
                                        "correct_answer": "카페에서:At the cafe,공원에서:At the park,집에서:At home",
                                        "order_index": 1
                                    },
                                    {
                                        "type": "match_pairs",
                                        "prompt": "Match activity phrases.",
                                        "content": {"pairs": [{"left": "커피를 마셔요", "right": "Drink coffee"}, {"left": "책을 읽어요", "right": "Read a book"}, {"left": "운동해요", "right": "Exercise"}]},
                                        "correct_answer": "커피를 마셔요:Drink coffee,책을 읽어요:Read a book,운동해요:Exercise",
                                        "order_index": 2
                                    },
                                    {
                                        "type": "match_pairs",
                                        "prompt": "Match demonstratives.",
                                        "content": {"pairs": [{"left": "여기", "right": "Here"}, {"left": "저기", "right": "Over there"}, {"left": "어디", "right": "Where"}]},
                                        "correct_answer": "여기:Here,저기:Over there,어디:Where",
                                        "order_index": 3
                                    },
                                    {
                                        "type": "fill_in_blank",
                                        "prompt": "Complete: '___에서 커피를 마셔요.' (I drink coffee at a cafe.)",
                                        "content": {"sentence_with_blank": "___에서 커피를 마셔요.", "hint": "cafe"},
                                        "correct_answer": "카페",
                                        "order_index": 4
                                    },
                                    {
                                        "type": "fill_in_blank",
                                        "prompt": "Complete: '___에서 운동해요.' (I exercise at the park.)",
                                        "content": {"sentence_with_blank": "___에서 운동해요.", "hint": "park"},
                                        "correct_answer": "공원",
                                        "order_index": 5
                                    }
                                ]
                            }
                        ]
                    },
                    {
                        "title": "Basic Questions",
                        "icon": "questions",
                        "order_index": 3,
                        "lessons": [
                            {
                                "title": "What & Where",
                                "order_index": 1,
                                "xp_reward": 10,
                                "exercises": [
                                    {
                                        "type": "type_answer",
                                        "prompt": "Type the English translation of '이게 뭐예요?'",
                                        "content": {"accepted_alternatives": ["What's this?", "What is it?"]},
                                        "correct_answer": "What is this?",
                                        "order_index": 1
                                    },
                                    {
                                        "type": "type_answer",
                                        "prompt": "Type the English translation of '어디예요?'",
                                        "content": {"accepted_alternatives": ["Where are you?", "Where is it"]},
                                        "correct_answer": "Where is it?",
                                        "order_index": 2
                                    },
                                    {
                                        "type": "translate",
                                        "prompt": "Translate: '학교가 어디예요?'",
                                        "content": {"word_bank": ["Where", "is", "the", "school", "what"], "target_sentence": "학교가 어디예요?"},
                                        "correct_answer": "Where is the school",
                                        "order_index": 3
                                    },
                                    {
                                        "type": "translate",
                                        "prompt": "Translate: '이름이 뭐예요?'",
                                        "content": {"word_bank": ["What", "is", "your", "name", "where"], "target_sentence": "이름이 뭐예요?"},
                                        "correct_answer": "What is your name",
                                        "order_index": 4
                                    },
                                    {
                                        "type": "multiple_choice",
                                        "prompt": "Which Korean word means 'What'?",
                                        "content": {"options": ["뭐", "어디", "누구", "언제"]},
                                        "correct_answer": "뭐",
                                        "order_index": 5
                                    }
                                ]
                            },
                            {
                                "title": "Who & How",
                                "order_index": 2,
                                "xp_reward": 10,
                                "exercises": [
                                    {
                                        "type": "type_answer",
                                        "prompt": "Type the English translation of '누구예요?'",
                                        "content": {"accepted_alternatives": ["Who is that?", "Who is it"]},
                                        "correct_answer": "Who is it?",
                                        "order_index": 1
                                    },
                                    {
                                        "type": "type_answer",
                                        "prompt": "Type the English translation of '괜찮아요?'",
                                        "content": {"accepted_alternatives": ["Is it okay?", "Are you fine?"]},
                                        "correct_answer": "Are you okay?",
                                        "order_index": 2
                                    },
                                    {
                                        "type": "translate",
                                        "prompt": "Translate: '네, 괜찮아요.'",
                                        "content": {"word_bank": ["Yes", "I", "am", "okay", "no"], "target_sentence": "네, 괜찮아요."},
                                        "correct_answer": "Yes I am okay",
                                        "order_index": 3
                                    },
                                    {
                                        "type": "translate",
                                        "prompt": "Translate: '누구예요?'",
                                        "content": {"word_bank": ["Who", "is", "it", "where", "what"], "target_sentence": "누구예요?"},
                                        "correct_answer": "Who is it",
                                        "order_index": 4
                                    },
                                    {
                                        "type": "multiple_choice",
                                        "prompt": "Which Korean question means 'Where is it?'",
                                        "content": {"options": ["어디예요?", "뭐예요?", "누구예요?", "얼마예요?"]},
                                        "correct_answer": "어디예요?",
                                        "order_index": 5
                                    }
                                ]
                            }
                        ]
                    }
                ]
            }
        ]

        total_units = 0
        total_skills = 0
        total_lessons = 0
        total_exercises = 0
        skill_id_map = {}  # Map (unit_order, skill_order) -> skill object

        for u_data in units_data:
            unit = Unit(
                course_id=course.id,
                title=u_data["title"],
                description=u_data["description"],
                order_index=u_data["order_index"],
                color=u_data["color"]
            )
            db.add(unit)
            db.flush()
            total_units += 1

            for s_data in u_data["skills"]:
                skill = Skill(
                    unit_id=unit.id,
                    title=s_data["title"],
                    icon=s_data["icon"],
                    order_index=s_data["order_index"],
                    total_lessons=len(s_data["lessons"])
                )
                db.add(skill)
                db.flush()
                total_skills += 1
                skill_id_map[(u_data["order_index"], s_data["order_index"])] = skill

                for l_data in s_data["lessons"]:
                    lesson = Lesson(
                        skill_id=skill.id,
                        title=l_data["title"],
                        order_index=l_data["order_index"],
                        xp_reward=l_data["xp_reward"]
                    )
                    db.add(lesson)
                    db.flush()
                    total_lessons += 1

                    for e_data in l_data["exercises"]:
                        exercise = Exercise(
                            lesson_id=lesson.id,
                            type=e_data["type"],
                            prompt=e_data["prompt"],
                            content=e_data["content"],
                            correct_answer=e_data["correct_answer"],
                            order_index=e_data["order_index"]
                        )
                        db.add(exercise)
                        total_exercises += 1

        db.flush()
        print(f"[OK] Seeded Course Content: {total_units} Units, {total_skills} Skills, {total_lessons} Lessons, {total_exercises} Exercises.")

        # -------------------------------------------------------------
        # 3. CREATE DEMO USERS (Default Learner & Leaderboard Users)
        # -------------------------------------------------------------
        demo_learner = User(
            username="demo_learner",
            email="demo_learner@duolingo.clone",
            xp=540,
            streak_count=3,
            hearts=5,
            gems=500,
            daily_xp_goal=50,
            daily_xp_earned=30,
            last_activity_date=date.today()
        )
        
        leaderboard_users = [
            User(username="seoulstar", email="seoulstar@duolingo.clone", xp=1850, streak_count=12, hearts=5, gems=1200, last_activity_date=date.today()),
            User(username="minji_demo", email="minji@duolingo.clone", xp=1420, streak_count=8, hearts=4, gems=850, last_activity_date=date.today()),
            User(username="hanul_demo", email="hanul@duolingo.clone", xp=970, streak_count=5, hearts=5, gems=600, last_activity_date=date.today()),
            User(username="jiyoon_demo", email="jiyoon@duolingo.clone", xp=620, streak_count=4, hearts=3, gems=450, last_activity_date=date.today()),
        ]

        db.add(demo_learner)
        for u in leaderboard_users:
            db.add(u)
        db.flush()
        print(f"[OK] Seeded 5 Demo Users (Default Learner ID: {demo_learner.id}).")

        # -------------------------------------------------------------
        # 4. CREATE USER SKILL PROGRESS FOR DEMO LEARNER
        # -------------------------------------------------------------
        # Skill 1 (Hangul Basics): Completed (2/2 lessons, crown level 1)
        hangul_skill = skill_id_map[(1, 1)]
        progress_skill1 = UserSkillProgress(
            user_id=demo_learner.id,
            skill_id=hangul_skill.id,
            lessons_completed=2,
            crown_level=1,
            is_completed=True,
            is_legendary=False
        )

        # Skill 2 (Greetings): Completed (2/2 lessons, crown level 1)
        greetings_skill = skill_id_map[(1, 2)]
        progress_skill2 = UserSkillProgress(
            user_id=demo_learner.id,
            skill_id=greetings_skill.id,
            lessons_completed=2,
            crown_level=1,
            is_completed=True,
            is_legendary=False
        )

        # Skill 3 (Introducing Yourself): Available / In-progress (1/2 lessons, crown level 0)
        intro_skill = skill_id_map[(1, 3)]
        progress_skill3 = UserSkillProgress(
            user_id=demo_learner.id,
            skill_id=intro_skill.id,
            lessons_completed=1,
            crown_level=0,
            is_completed=False,
            is_legendary=False
        )

        db.add(progress_skill1)
        db.add(progress_skill2)
        db.add(progress_skill3)
        db.flush()
        print("[OK] Seeded Demo Learner Skill Progress (Completed: 2, In-Progress: 1).")

        # -------------------------------------------------------------
        # 5. CREATE ACHIEVEMENTS & EARNED ACHIEVEMENTS
        # -------------------------------------------------------------
        achievements_data = [
            {
                "code": "first_lesson",
                "title": "First Steps",
                "description": "Complete your very first lesson.",
                "icon": "first_lesson_icon",
                "requirement_type": "lessons",
                "requirement_value": 1
            },
            {
                "code": "hangul_starter",
                "title": "Hangul Master",
                "description": "Complete the Hangul Basics skill.",
                "icon": "hangul_icon",
                "requirement_type": "skills",
                "requirement_value": 1
            },
            {
                "code": "streak_starter",
                "title": "Wildfire",
                "description": "Reach a 3-day streak.",
                "icon": "streak_icon",
                "requirement_type": "streak",
                "requirement_value": 3
            },
            {
                "code": "xp_hunter",
                "title": "XP Hunter",
                "description": "Earn 500 total XP.",
                "icon": "xp_icon",
                "requirement_type": "xp",
                "requirement_value": 500
            },
            {
                "code": "skill_master",
                "title": "Skill Master",
                "description": "Master any skill to Crown Level 1.",
                "icon": "crown_icon",
                "requirement_type": "skills",
                "requirement_value": 1
            }
        ]

        ach_objects = []
        for a_data in achievements_data:
            ach = Achievement(
                code=a_data["code"],
                title=a_data["title"],
                description=a_data["description"],
                icon=a_data["icon"],
                requirement_type=a_data["requirement_type"],
                requirement_value=a_data["requirement_value"]
            )
            db.add(ach)
            ach_objects.append(ach)
        
        db.flush()

        # Award demo_learner earned achievements (demo_learner meets all 5 requirements!)
        for ach in ach_objects:
            ua = UserAchievement(
                user_id=demo_learner.id,
                achievement_id=ach.id,
                earned_at=datetime.utcnow()
            )
            db.add(ua)

        db.flush()
        print(f"[OK] Seeded {len(ach_objects)} Achievements and awarded earned achievements to demo_learner.")

        # Commit transaction
        db.commit()
        print("\n=== DATABASE SEEDING COMPLETED SUCCESSFULLY ===")
        return True

    except Exception as e:
        db.rollback()
        print(f"\n[FAIL] Error occurred during seeding: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
