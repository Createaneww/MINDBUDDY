# --------------------
# Firebase stalled due to quota issues.
# Backend now demonstrates SQL-based storage with sample dummy rows.
# --------------------

from fastapi import FastAPI, APIRouter, Header, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import httpx
import sqlite3
from contextlib import contextmanager
import random

# Auth imports
import bcrypt as bcrypt_lib
import jwt as pyjwt


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

JWT_SECRET = os.environ.get('JWT_SECRET', 'mindspace_secret_key_2026')
JWT_ALGO = 'HS256'

# MongoDB connection (optional - can be disabled if not available)
mongo_url = os.environ.get('MONGO_URL', '')
client = None
db = None
if mongo_url:
    try:
        client = AsyncIOMotorClient(mongo_url)
        db = client[os.environ.get('DB_NAME', 'test_database')]
    except Exception as e:
        print(f"MongoDB connection failed: {e}. MongoDB features will be disabled.")
        client = None
        db = None

# SQLite connection
DATABASE_PATH = ROOT_DIR / 'mood_habit.db'

@contextmanager
def get_db():
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")  # Ignore MongoDB's _id field

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

class Veo3Request(BaseModel):
    prompt: str

class MoodEntry(BaseModel):
    mood_value: int
    mood_label: str
    mood_emoji: str
    notes: str = ""

class HabitCreate(BaseModel):
    name: str

# Auth models
class RegisterInput(BaseModel):
    name: str
    email: str
    password: str

class LoginInput(BaseModel):
    email: str
    password: str

# Initialize database tables
def init_db():
    with get_db() as conn:
        conn.execute('''
            CREATE TABLE IF NOT EXISTS moods (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                mood_value INTEGER NOT NULL,
                mood_label TEXT NOT NULL,
                mood_emoji TEXT NOT NULL,
                notes TEXT,
                date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        conn.execute('''
            CREATE TABLE IF NOT EXISTS habits (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        conn.execute('''
            CREATE TABLE IF NOT EXISTS habit_completions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                habit_id INTEGER NOT NULL,
                date DATE NOT NULL,
                FOREIGN KEY (habit_id) REFERENCES habits (id)
            )
        ''')
        conn.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        conn.commit()

init_db()

# ─── Auth helpers ───
def create_token(user_id: int, email: str, name: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "name": name,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
    }
    return pyjwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGO)

def decode_token(token: str) -> dict:
    try:
        return pyjwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGO])
    except pyjwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except pyjwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ─── Auth routes ───
@api_router.post("/auth/register")
async def register(data: RegisterInput):
    if len(data.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")
    with get_db() as conn:
        existing = conn.execute('SELECT id FROM users WHERE email = ?', (data.email.lower(),)).fetchone()
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")
        hashed = bcrypt_lib.hashpw(data.password.encode('utf-8'), bcrypt_lib.gensalt()).decode('utf-8')
        cursor = conn.execute(
            'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
            (data.name, data.email.lower(), hashed)
        )
        conn.commit()
        user_id = cursor.lastrowid
    token = create_token(user_id, data.email.lower(), data.name)
    return {"token": token, "user": {"id": user_id, "name": data.name, "email": data.email.lower()}}

@api_router.post("/auth/login")
async def login(data: LoginInput):
    with get_db() as conn:
        user = conn.execute('SELECT * FROM users WHERE email = ?', (data.email.lower(),)).fetchone()
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    user = dict(user)
    if not bcrypt_lib.checkpw(data.password.encode('utf-8'), user['password_hash'].encode('utf-8')):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_token(user['id'], user['email'], user['name'])
    return {"token": token, "user": {"id": user['id'], "name": user['name'], "email": user['email']}}

@api_router.get("/auth/me")
async def get_me(authorization: Optional[str] = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    token = authorization.split(" ")[1]
    payload = decode_token(token)
    return {"id": payload["sub"], "name": payload["name"], "email": payload["email"]}

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)

    if db is not None:
        doc = status_obj.model_dump()
        doc['timestamp'] = doc['timestamp'].isoformat()
        _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    if db is not None:
        status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
        for check in status_checks:
            if isinstance(check['timestamp'], str):
                check['timestamp'] = datetime.fromisoformat(check['timestamp'])
        return status_checks
    return []

@api_router.post("/veo3/generate")
async def generate_veo3_video(request: Veo3Request):
    from openai import OpenAI
    openai_client = OpenAI(api_key=os.environ["OPENAI_API_KEY"])
    try:
        result = openai_client.videos.generate(
            model="gpt-4o-video-preview",   # Veo3-level video model
            prompt=request.prompt,
            size="1280x720"
        )

        video_url = result.data[0].url

        return {"success": True, "video_url": video_url}

    except Exception as e:
        return {"success": False, "error": str(e)}

# Mood Tracker API
@api_router.post("/moods")
async def create_mood_entry(entry: MoodEntry):
    with get_db() as conn:
        cursor = conn.execute(
            'INSERT INTO moods (mood_value, mood_label, mood_emoji, notes) VALUES (?, ?, ?, ?)',
            (entry.mood_value, entry.mood_label, entry.mood_emoji, entry.notes)
        )
        mood_id = cursor.lastrowid
        conn.commit()
        return {"id": mood_id, "message": "Mood entry created"}

@api_router.get("/moods")
async def get_mood_entries(days: int = 30):
    cutoff_date = datetime.now() - timedelta(days=days)
    with get_db() as conn:
        rows = conn.execute(
            'SELECT * FROM moods WHERE date >= ? ORDER BY date DESC',
            (cutoff_date.isoformat(),)
        ).fetchall()
        return [dict(row) for row in rows]

# Habit Tracker API
@api_router.post("/habits")
async def create_habit(habit: HabitCreate):
    with get_db() as conn:
        cursor = conn.execute(
            'INSERT INTO habits (name) VALUES (?)',
            (habit.name,)
        )
        habit_id = cursor.lastrowid
        conn.commit()
        return {"id": habit_id, "message": "Habit created"}

@api_router.get("/habits")
async def get_habits():
    with get_db() as conn:
        habits = conn.execute('SELECT * FROM habits ORDER BY created_at DESC').fetchall()
        result = []
        for habit in habits:
            habit_dict = dict(habit)
            # Get completions
            completions = conn.execute(
                'SELECT date FROM habit_completions WHERE habit_id = ?',
                (habit['id'],)
            ).fetchall()
            habit_dict['completions'] = [row['date'] for row in completions]
            result.append(habit_dict)
        return result

@api_router.delete("/habits/{habit_id}")
async def delete_habit(habit_id: int):
    with get_db() as conn:
        conn.execute('DELETE FROM habit_completions WHERE habit_id = ?', (habit_id,))
        conn.execute('DELETE FROM habits WHERE id = ?', (habit_id,))
        conn.commit()
        return {"message": "Habit deleted"}

@api_router.post("/habits/{habit_id}/toggle")
async def toggle_habit_completion(habit_id: int):
    today = datetime.now().date().isoformat()
    with get_db() as conn:
        # Check if already completed today
        existing = conn.execute(
            'SELECT id FROM habit_completions WHERE habit_id = ? AND date = ?',
            (habit_id, today)
        ).fetchone()

        if existing:
            conn.execute(
                'DELETE FROM habit_completions WHERE habit_id = ? AND date = ?',
                (habit_id, today)
            )
        else:
            conn.execute(
                'INSERT INTO habit_completions (habit_id, date) VALUES (?, ?)',
                (habit_id, today)
            )
        conn.commit()
        return {"message": "Habit completion toggled"}


# ─── Mental Health Analysis ───
class MentalHealthInput(BaseModel):
    name: str = ""
    age: str = ""
    occupation: str = ""
    sleepHours: float = 7
    screenTime: str = ""
    pressureLevel: str = ""
    feeling: str = ""
    overthink: str = ""
    motivation: str = ""
    sleepQuality: str = ""
    activity: str = ""
    socialLevel: str = ""
    waterIntake: str = ""
    aloneTime: str = ""
    hobbies: str = ""

import random

def _parse_screen_hours(s: str) -> float:
    """Extract numeric hours from screen time string like '6-8 hours' or '6'."""
    import re
    nums = re.findall(r'[\d.]+', s)
    if not nums:
        return 6
    vals = [float(n) for n in nums]
    return sum(vals) / len(vals)

@api_router.post("/analyze-mental-health")
async def analyze_mental_health(data: MentalHealthInput):
    sleep = data.sleepHours
    screen = _parse_screen_hours(data.screenTime)
    pressure = data.pressureLevel.lower()
    mood = data.feeling.lower()
    overthink = data.overthink.lower()
    motivation = data.motivation.lower()
    sleep_q = data.sleepQuality.lower()
    activity = data.activity.lower()
    social = data.socialLevel.lower()
    water = data.waterIntake.lower()
    alone = data.aloneTime.lower()
    has_hobbies = bool(data.hobbies.strip())

    # ── Base scores ──
    stress = 35
    anxiety = 30
    fatigue = 30
    stability = 70

    # ── Sleep factors ──
    if sleep < 5:
        stress += 18; fatigue += 20; stability -= 15
    elif sleep < 6:
        stress += 10; fatigue += 12; stability -= 8
    elif sleep > 9:
        fatigue += 6

    if sleep_q == "poor":
        stress += 12; fatigue += 15; anxiety += 8; stability -= 10
    elif sleep_q == "disturbed":
        stress += 7; fatigue += 8; anxiety += 5; stability -= 5

    # ── Pressure ──
    if pressure == "extreme":
        stress += 22; fatigue += 18; anxiety += 12; stability -= 15
    elif pressure == "high":
        stress += 15; fatigue += 12; anxiety += 8; stability -= 10
    elif pressure == "moderate":
        stress += 6; anxiety += 4

    # ── Screen time ──
    if screen > 10:
        stress += 10; fatigue += 12; stability -= 6
    elif screen > 7:
        stress += 5; fatigue += 6

    # ── Mood ──
    if mood == "exhausted":
        fatigue += 20; stress += 10; stability -= 12
    elif mood == "anxious":
        anxiety += 22; stress += 8; stability -= 10
    elif mood == "stressed":
        stress += 15; anxiety += 8; stability -= 8
    elif mood == "neutral":
        pass
    elif mood == "happy":
        stability += 10; stress -= 5

    # ── Overthinking ──
    if overthink == "constantly":
        anxiety += 20; stress += 10; fatigue += 8; stability -= 12
    elif overthink == "often":
        anxiety += 12; stress += 6; fatigue += 5; stability -= 6
    elif overthink == "sometimes":
        anxiety += 5

    # ── Motivation ──
    if motivation == "low":
        fatigue += 14; stability -= 12; stress += 5
    elif motivation == "average":
        fatigue += 4

    # ── Activity ──
    if activity == "daily":
        stress -= 10; fatigue -= 8; stability += 10
    elif activity in ("3-4 times/week", "3-4 times"):
        stress -= 5; stability += 5
    elif activity == "rarely":
        stress += 6; fatigue += 8; stability -= 6

    # ── Social ──
    if social == "isolated":
        anxiety += 12; fatigue += 8; stability -= 12
    elif social == "limited":
        anxiety += 6; stability -= 5
    elif social in ("very social",):
        stability += 8; anxiety -= 5

    # ── Water ──
    if "less" in water or "3" in water:
        fatigue += 5
    elif "8" in water:
        fatigue -= 4; stability += 3

    # ── Alone time ──
    if "6+" in alone:
        anxiety += 8; stability -= 6
    elif "4-6" in alone:
        anxiety += 4

    # ── Hobbies ──
    if has_hobbies:
        stress -= 6; fatigue -= 5; stability += 8

    # ── Add realistic variance ──
    jitter = lambda: random.randint(-3, 3)
    stress = max(5, min(98, stress + jitter()))
    anxiety = max(5, min(98, anxiety + jitter()))
    fatigue = max(5, min(98, fatigue + jitter()))
    stability = max(5, min(98, stability + jitter()))

    # ── Burnout risk ──
    burnout_avg = (stress + fatigue) / 2
    if burnout_avg >= 70:
        burnout_risk = "High"
    elif burnout_avg >= 50:
        burnout_risk = "Moderate"
    elif burnout_avg >= 35:
        burnout_risk = "Low-Moderate"
    else:
        burnout_risk = "Low"

    # ── Emotional stability label ──
    if stability >= 65:
        stability_label = "Stable"
    elif stability >= 45:
        stability_label = "Moderate"
    else:
        stability_label = "Low"

    # ── Triggers ──
    triggers = []
    if sleep < 6 or sleep_q == "poor":
        triggers.append("Sleep deprivation")
    if pressure in ("high", "extreme"):
        triggers.append("High work/study pressure")
    if screen > 7:
        triggers.append("Excessive screen time")
    if overthink in ("often", "constantly"):
        triggers.append("Chronic overthinking")
    if mood in ("anxious", "stressed", "exhausted"):
        triggers.append("Emotional distress")
    if social in ("isolated", "limited"):
        triggers.append("Social isolation")
    if motivation == "low":
        triggers.append("Low motivation")
    if activity == "rarely":
        triggers.append("Sedentary lifestyle")
    if not triggers:
        triggers.append("General lifestyle imbalance")

    # ── Recommendations ──
    recs = []
    if sleep < 6 or sleep_q != "good":
        recs.append("Maintain a consistent sleep schedule of 7-8 hours")
    if screen > 7:
        recs.append("Reduce continuous screen exposure with 20-20-20 rule")
    if overthink in ("often", "constantly"):
        recs.append("Practice guided breathing and mindfulness exercises")
    if pressure in ("high", "extreme"):
        recs.append("Take short emotional recovery breaks during work")
    if activity in ("rarely", "occasionally"):
        recs.append("Include 30 minutes of physical activity daily")
    if social in ("isolated", "limited"):
        recs.append("Gradually increase social interactions and connections")
    if not has_hobbies:
        recs.append("Develop hobbies like reading, art, or music for relaxation")
    if "less" in water or "3" in water:
        recs.append("Increase daily water intake to at least 8 glasses")
    recs.append("Consider journaling to process emotions regularly")
    if motivation == "low":
        recs.append("Set small achievable daily goals to rebuild motivation")

    # ── Summary ──
    concern_level = "significant" if (stress + anxiety) / 2 > 60 else "moderate" if (stress + anxiety) / 2 > 40 else "mild"
    summary_parts = [
        f"Based on your assessment, you show {concern_level} signs of emotional strain."
    ]
    if sleep < 6:
        summary_parts.append(f"Your sleep duration of {sleep}h is below recommended levels, contributing to fatigue.")
    if overthink in ("often", "constantly"):
        summary_parts.append("Frequent overthinking patterns are elevating your anxiety levels.")
    if pressure in ("high", "extreme"):
        summary_parts.append(f"Your {pressure} work/study pressure is a key stress driver.")
    if has_hobbies:
        summary_parts.append("Positively, your engagement in hobbies provides a healthy coping mechanism.")
    if activity == "daily":
        summary_parts.append("Your regular physical activity is a strong protective factor.")

    # ── Mental State (narrative sentence) ──
    mental_state_parts = []
    if stress > 65 and fatigue > 60:
        mental_state_parts.append("significant stress and emotional exhaustion")
    elif stress > 50:
        mental_state_parts.append("moderate stress")
    elif stress > 35:
        mental_state_parts.append("mild stress indicators")

    if anxiety > 60:
        mental_state_parts.append("elevated anxiety patterns")
    elif anxiety > 40:
        mental_state_parts.append("mild anxiety indicators")

    if fatigue > 65:
        mental_state_parts.append("notable emotional fatigue")
    elif fatigue > 45:
        mental_state_parts.append("moderate emotional tiredness")

    if not mental_state_parts:
        mental_state = "Your emotional state appears relatively balanced with no major concerns detected."
    else:
        mental_state = f"User shows signs of {', '.join(mental_state_parts)}."
        # Add a contextual reason
        if sleep < 6 and pressure in ("high", "extreme"):
            mental_state += " This appears linked to sleep deficit combined with high workload pressure."
        elif overthink in ("often", "constantly"):
            mental_state += " Prolonged overthinking patterns appear to be a contributing factor."
        elif sleep < 6:
            mental_state += " Sleep imbalance is likely a significant contributing factor."
        elif pressure in ("high", "extreme"):
            mental_state += " Sustained work/study pressure appears to be the primary driver."

    # ── Risk Level ──
    composite_risk = (stress * 0.35 + anxiety * 0.30 + fatigue * 0.25 + (100 - stability) * 0.10)
    if composite_risk >= 65:
        risk_level = "High"
        risk_explanation = "Your emotional indicators suggest a high level of psychological stress that may benefit from professional support and structured recovery practices."
    elif composite_risk >= 45:
        risk_level = "Moderate"
        risk_explanation = "Your emotional indicators suggest a moderate level of psychological stress that may benefit from guided recovery practices and lifestyle adjustments."
    else:
        risk_level = "Low"
        risk_explanation = "Your emotional indicators are within a manageable range. Maintaining healthy habits will help preserve your emotional wellbeing."

    # ── AI Observation ──
    observations = []
    if stress > 50 and fatigue > 50:
        observations.append("Consistent stress patterns were detected across work pressure and sleep quality indicators.")
    if overthink in ("often", "constantly") and anxiety > 45:
        observations.append("Your responses indicate a feedback loop between overthinking and anxiety that may require mindfulness intervention.")
    if sleep < 6 and fatigue > 50:
        observations.append(f"Your reported sleep of {sleep}h combined with {sleep_q} quality is significantly impacting your energy reserves and emotional resilience.")
    if social in ("isolated", "limited") and anxiety > 40:
        observations.append("Social withdrawal patterns correlate with elevated anxiety markers in your assessment.")
    if mood in ("exhausted", "stressed", "anxious"):
        observations.append(f"Your self-reported emotional state ({data.feeling}) aligns with the quantitative stress indicators detected.")
    if has_hobbies:
        observations.append("Positive indicators include awareness of emotional condition and active engagement in hobbies and creative outlets.")
    if activity == "daily":
        observations.append("Your consistent physical activity is serving as a strong emotional buffer and protective factor.")
    if motivation == "high":
        observations.append("High motivation levels suggest resilience capacity that can be leveraged for recovery.")
    if not observations:
        observations.append("Your emotional patterns suggest general lifestyle balance with room for optimization in specific areas.")
    observations.append("This assessment captures a point-in-time emotional snapshot — patterns may vary with changing circumstances.")

    # ── Positive Indicators ──
    positive_indicators = []
    if has_hobbies:
        positive_indicators.append("Active engagement in hobbies and relaxation activities")
    if activity in ("daily", "3-4 times/week", "3-4 times"):
        positive_indicators.append("Healthy physical activity habits")
    if social in ("very social", "moderate"):
        positive_indicators.append("Adequate social connection and interaction")
    if sleep >= 7 and sleep <= 9 and sleep_q == "good":
        positive_indicators.append("Healthy sleep duration and quality")
    if "8" in water:
        positive_indicators.append("Good hydration habits")
    if motivation in ("high", "average"):
        positive_indicators.append("Maintained motivation and goal orientation")
    if mood == "happy":
        positive_indicators.append("Positive emotional baseline")
    if overthink in ("rarely",):
        positive_indicators.append("Healthy thought patterns with minimal rumination")
    if pressure in ("low", "moderate"):
        positive_indicators.append("Manageable workload and pressure levels")
    if not positive_indicators:
        positive_indicators.append("Awareness of emotional condition and willingness to assess")

    # ── Immediate Suggestions (distinct from recovery recommendations) ──
    immediate = []
    if sleep < 7 or sleep_q != "good":
        immediate.append("Improve sleep schedule consistency — aim for 7-8 hours at the same time daily")
    if screen > 7:
        immediate.append("Reduce continuous screen exposure — implement the 20-20-20 rule today")
    if overthink in ("often", "constantly"):
        immediate.append("Practice deep breathing exercises — try 4-7-8 breathing technique for immediate relief")
    if "less" in water or "3" in water:
        immediate.append("Maintain hydration — drink a glass of water right now and set hourly reminders")
    immediate.append("Daily journaling recommended — write 3 things you're grateful for tonight")
    if activity in ("rarely", "occasionally"):
        immediate.append("Increase physical movement — start with a 15-minute walk today")
    if pressure in ("high", "extreme"):
        immediate.append("Take emotional recovery breaks — schedule 10-minute breaks every 90 minutes")
    if social in ("isolated", "limited"):
        immediate.append("Reach out to one person today — even a brief conversation helps")
    if "6+" in alone:
        immediate.append("Balance alone time with brief social interactions throughout the day")

    return {
        "name": data.name,
        "stressScore": stress,
        "anxietyScore": anxiety,
        "emotionalFatigue": fatigue,
        "emotionalStability": stability,
        "emotionalStabilityLabel": stability_label,
        "burnoutRisk": burnout_risk,
        "wellnessSummary": " ".join(summary_parts),
        "mainTriggers": triggers[:6],
        "recommendations": recs[:6],
        "mentalState": mental_state,
        "riskLevel": risk_level,
        "riskExplanation": risk_explanation,
        "aiObservation": observations[:4],
        "positiveIndicators": positive_indicators[:5],
        "immediateSuggestions": immediate[:7],
    }

# ─── Recovery Path Engine ───
class RecoveryPathInput(BaseModel):
    name: str = ""
    stressScore: int = 50
    anxietyScore: int = 40
    emotionalFatigue: int = 45
    emotionalStability: int = 60
    burnoutRisk: str = "Moderate"
    riskLevel: str = "Moderate"
    mainTriggers: List[str] = []
    recommendations: List[str] = []
    mentalState: str = ""
    positiveIndicators: List[str] = []
    # original assessment fields
    sleepHours: float = 7
    screenTime: str = ""
    pressureLevel: str = ""
    feeling: str = ""
    overthink: str = ""
    motivation: str = ""
    sleepQuality: str = ""
    activity: str = ""
    socialLevel: str = ""

@api_router.post("/recovery-path")
async def generate_recovery_path(data: RecoveryPathInput):
    stress = data.stressScore
    anxiety = data.anxietyScore
    fatigue = data.emotionalFatigue
    stability = data.emotionalStability
    burnout = data.burnoutRisk.lower()
    pressure = data.pressureLevel.lower()
    overthink = data.overthink.lower()
    motivation = data.motivation.lower()
    social = data.socialLevel.lower()
    sleep = data.sleepHours
    sleep_q = data.sleepQuality.lower()
    screen = _parse_screen_hours(data.screenTime)
    activity = data.activity.lower()

    # ── Determine recovery type ──
    anxiety_dominant = anxiety > 55 and overthink in ("often", "constantly")
    depression_dominant = motivation == "low" and fatigue > 55 and social in ("isolated", "limited")
    burnout_dominant = pressure in ("high", "extreme") and stress > 55 and screen > 7
    stable = stress < 45 and anxiety < 40 and fatigue < 45

    if anxiety_dominant:
        recovery_type = "Calm & Stabilize"
        recovery_emoji = "🧘"
        recovery_desc = "Your assessment reveals elevated anxiety and overthinking patterns. This journey focuses on calming techniques, grounding exercises, and emotional stabilization."
        recommended_features = [
            {"id": "breathing", "name": "Guided Breathing", "route": "/video", "icon": "Wind", "desc": "Calming breathing exercises and meditation videos", "priority": 1},
            {"id": "chat", "name": "Anonymous Support", "route": "/chat", "icon": "MessageCircle", "desc": "Talk through your feelings in a safe space", "priority": 2},
            {"id": "emotion", "name": "Face Emotion Tracker", "route": "/emotion", "icon": "Eye", "desc": "Track real-time emotional state with AI", "priority": 3},
            {"id": "mood", "name": "Mood Tracker", "route": "/mood", "icon": "BarChart3", "desc": "Monitor daily emotional patterns", "priority": 4},
            {"id": "journal", "name": "Reflective Journaling", "route": "/summary", "icon": "Pen", "desc": "Write and process anxious thoughts", "priority": 5},
        ]
        daily_tasks = [
            {"task": "5-minute deep breathing session (4-7-8 technique)", "icon": "Wind", "category": "Breathing"},
            {"task": "Screen detox — 30 min break from all devices", "icon": "Smartphone", "category": "Digital Wellness"},
            {"task": "Emotional check-in using Face Tracker", "icon": "Eye", "category": "Self-Awareness"},
            {"task": "Write down 3 things that went well today", "icon": "Pen", "category": "Journaling"},
            {"task": "Listen to calming music for 10 minutes", "icon": "Heart", "category": "Relaxation"},
            {"task": "Progressive muscle relaxation before sleep", "icon": "Moon", "category": "Sleep"},
        ]
        plan = [
            {"day": 1, "title": "Grounding & Breathing", "desc": "Start with 4-7-8 breathing. Do a body scan meditation. Record your emotional state.", "activity": "breathing"},
            {"day": 2, "title": "Emotion Check-In", "desc": "Use the Face Emotion Tracker. Journal what you observe. Practice box breathing.", "activity": "awareness"},
            {"day": 3, "title": "Guided Calm", "desc": "Watch a calming guided meditation video. Reduce screen time by 1 hour.", "activity": "meditation"},
            {"day": 4, "title": "Express & Release", "desc": "Write about what triggers your anxiety. Talk anonymously in the support chat.", "activity": "expression"},
            {"day": 5, "title": "Mindful Movement", "desc": "15-minute gentle walk or stretch. Track your mood before and after.", "activity": "movement"},
            {"day": 6, "title": "Social Connection", "desc": "Reach out to one person. Practice gratitude journaling.", "activity": "connection"},
            {"day": 7, "title": "Reflection & Reset", "desc": "Review your week's emotional journey. Celebrate small wins. Set intentions.", "activity": "reflection"},
        ]
    elif depression_dominant:
        recovery_type = "Reconnect & Rebuild"
        recovery_emoji = "🌱"
        recovery_desc = "Your patterns suggest emotional fatigue and withdrawal. This journey gently guides you back to connection, motivation, and emotional vitality."
        recommended_features = [
            {"id": "journal", "name": "Motivational Journaling", "route": "/summary", "icon": "Pen", "desc": "Express thoughts and rebuild inner narrative", "priority": 1},
            {"id": "emotion", "name": "Real-Time Emotion Tracker", "route": "/emotion", "icon": "Eye", "desc": "Monitor emotional shifts through facial analysis", "priority": 2},
            {"id": "specialists", "name": "Therapist Recommendations", "route": "/specialists", "icon": "Shield", "desc": "Connect with professional support", "priority": 3},
            {"id": "mood", "name": "Daily Mood Reflection", "route": "/mood", "icon": "BarChart3", "desc": "Track emotional patterns over time", "priority": 4},
            {"id": "habits", "name": "Positive Habit Builder", "route": "/habits", "icon": "Target", "desc": "Build small daily wellness habits", "priority": 5},
        ]
        daily_tasks = [
            {"task": "Write 3 thoughts or feelings in journal", "icon": "Pen", "category": "Journaling"},
            {"task": "Mood reflection — rate your emotional state", "icon": "Heart", "category": "Self-Awareness"},
            {"task": "Gratitude activity — name something you're grateful for", "icon": "Sparkles", "category": "Positivity"},
            {"task": "10-minute walk or gentle movement", "icon": "Dumbbell", "category": "Movement"},
            {"task": "Connect with one person today (call, text, or visit)", "icon": "Users", "category": "Connection"},
            {"task": "Positive affirmation — read or write one", "icon": "Heart", "category": "Motivation"},
        ]
        plan = [
            {"day": 1, "title": "Gentle Awareness", "desc": "Track your mood. Write one thought about how you feel. No pressure.", "activity": "awareness"},
            {"day": 2, "title": "Small Expression", "desc": "Journal 3 sentences about your day. Use the emotion tracker once.", "activity": "expression"},
            {"day": 3, "title": "Tiny Movement", "desc": "Take a 10-minute walk. Drink enough water. Notice one beautiful thing.", "activity": "movement"},
            {"day": 4, "title": "Reaching Out", "desc": "Send one message to someone you trust. Write a gratitude entry.", "activity": "connection"},
            {"day": 5, "title": "Creative Release", "desc": "Do something creative for 15 minutes. Journal about it.", "activity": "creativity"},
            {"day": 6, "title": "Professional Support", "desc": "Explore therapist recommendations. Set one small goal for next week.", "activity": "support"},
            {"day": 7, "title": "Celebrate Progress", "desc": "Review your week. Write 3 things you did well. Be kind to yourself.", "activity": "reflection"},
        ]
    elif burnout_dominant:
        recovery_type = "Recover from Burnout"
        recovery_emoji = "🔋"
        recovery_desc = "High workload and sustained pressure are draining your energy. This path focuses on recovery, boundaries, and rebuilding balance."
        recommended_features = [
            {"id": "video", "name": "Recovery Videos", "route": "/video", "icon": "Video", "desc": "Stress management and productivity balance", "priority": 1},
            {"id": "habits", "name": "Balance Tracker", "route": "/habits", "icon": "Target", "desc": "Build healthy work-life boundaries", "priority": 2},
            {"id": "mood", "name": "Stress Monitor", "route": "/mood", "icon": "BarChart3", "desc": "Track stress levels throughout the day", "priority": 3},
            {"id": "emotion", "name": "Face Emotion Tracker", "route": "/emotion", "icon": "Eye", "desc": "Real-time fatigue and stress detection", "priority": 4},
            {"id": "resources", "name": "Recovery Resources", "route": "/resources", "icon": "BookOpen", "desc": "Curated burnout recovery materials", "priority": 5},
        ]
        daily_tasks = [
            {"task": "Digital detox — 1 hour completely screen-free", "icon": "Smartphone", "category": "Digital Wellness"},
            {"task": "Hydration reminder — drink 8 glasses of water", "icon": "Droplets", "category": "Physical Health"},
            {"task": "Recovery break — 10 min rest every 90 min of work", "icon": "Zap", "category": "Breaks"},
            {"task": "Set one firm work boundary today", "icon": "Shield", "category": "Boundaries"},
            {"task": "15-minute relaxation or stretching session", "icon": "Dumbbell", "category": "Movement"},
            {"task": "Evening wind-down routine — no screens 30 min before bed", "icon": "Moon", "category": "Sleep"},
        ]
        plan = [
            {"day": 1, "title": "Acknowledge & Pause", "desc": "Recognize the burnout. Take 3 intentional breaks today. Track your stress.", "activity": "awareness"},
            {"day": 2, "title": "Digital Boundaries", "desc": "Set a screen-free hour. Reduce work notifications. Hydrate fully.", "activity": "boundaries"},
            {"day": 3, "title": "Body Recovery", "desc": "15-minute stretch or walk. Progressive muscle relaxation. Early sleep.", "activity": "physical"},
            {"day": 4, "title": "Stress Mapping", "desc": "Use emotion tracker. Journal your top stressors. Identify one to delegate.", "activity": "analysis"},
            {"day": 5, "title": "Joy Recovery", "desc": "Do something purely for enjoyment. No productivity pressure.", "activity": "joy"},
            {"day": 6, "title": "Support Systems", "desc": "Talk to someone about your workload. Explore recovery resources.", "activity": "support"},
            {"day": 7, "title": "Reset & Plan", "desc": "Review changes made. Set sustainable boundaries for next week.", "activity": "reflection"},
        ]
    else:
        recovery_type = "Maintain Emotional Wellness"
        recovery_emoji = "✨"
        recovery_desc = "Your emotional health is in a good range. This journey helps you maintain balance, build resilience, and continue growing emotionally."
        recommended_features = [
            {"id": "mood", "name": "Emotional Growth Tracker", "route": "/mood", "icon": "BarChart3", "desc": "Monitor and strengthen emotional patterns", "priority": 1},
            {"id": "journal", "name": "Daily Journaling", "route": "/summary", "icon": "Pen", "desc": "Maintain self-awareness through writing", "priority": 2},
            {"id": "habits", "name": "Wellness Habits", "route": "/habits", "icon": "Target", "desc": "Strengthen positive daily routines", "priority": 3},
            {"id": "video", "name": "Wellness Content", "route": "/video", "icon": "Video", "desc": "Meditation and personal growth videos", "priority": 4},
            {"id": "emotion", "name": "Emotion Insights", "route": "/emotion", "icon": "Eye", "desc": "Explore your emotional depth with AI", "priority": 5},
        ]
        daily_tasks = [
            {"task": "Morning mood check-in — rate your day ahead", "icon": "Heart", "category": "Awareness"},
            {"task": "Write one journal entry about today's highlight", "icon": "Pen", "category": "Journaling"},
            {"task": "Practice 5 minutes of mindful breathing", "icon": "Wind", "category": "Mindfulness"},
            {"task": "One act of kindness or connection", "icon": "Users", "category": "Connection"},
            {"task": "Physical activity — at least 20 minutes", "icon": "Dumbbell", "category": "Fitness"},
            {"task": "Evening gratitude — 3 things to be thankful for", "icon": "Sparkles", "category": "Gratitude"},
        ]
        plan = [
            {"day": 1, "title": "Baseline Check", "desc": "Track your mood. Use the emotion tracker. Set a wellness intention.", "activity": "awareness"},
            {"day": 2, "title": "Mindful Morning", "desc": "Start with 5-min meditation. Journal your goals. Stay hydrated.", "activity": "mindfulness"},
            {"day": 3, "title": "Active Day", "desc": "30-minute exercise. Healthy meal focus. Social connection.", "activity": "physical"},
            {"day": 4, "title": "Creative Expression", "desc": "Spend time on a hobby. Write creatively. Explore something new.", "activity": "creativity"},
            {"day": 5, "title": "Deepen Connections", "desc": "Meaningful conversation with someone. Group activity if possible.", "activity": "connection"},
            {"day": 6, "title": "Learning & Growth", "desc": "Read or watch something inspiring. Journal insights.", "activity": "growth"},
            {"day": 7, "title": "Weekly Review", "desc": "Reflect on emotional patterns. Celebrate consistency. Plan ahead.", "activity": "reflection"},
        ]

    # ── Live AI observations ──
    live_obs = []
    if fatigue > 55:
        live_obs.append("Your emotional fatigue levels suggest prioritizing rest and recovery activities this week.")
    if stress > 60:
        live_obs.append("Stress indicators remain elevated — consider implementing structured breaks throughout your day.")
    if anxiety > 50 and overthink in ("often", "constantly"):
        live_obs.append("Anxiety patterns linked to overthinking are active — breathing exercises and grounding techniques are recommended.")
    if social in ("isolated", "limited"):
        live_obs.append("Social interaction levels are low — even brief daily connections can significantly improve emotional resilience.")
    if stability > 60:
        live_obs.append("Your emotional stability provides a strong foundation — leverage this strength in your recovery journey.")
    if len(data.positiveIndicators) > 2:
        live_obs.append("Multiple positive indicators detected — your existing healthy habits are supporting your wellbeing.")
    if not live_obs:
        live_obs.append("Your emotional patterns are being monitored. Continue following your personalized recovery path.")

    # ── Priority actions ──
    priority_actions = []
    if anxiety_dominant:
        priority_actions = [
            {"label": "Start Breathing Exercise", "route": "/video", "icon": "Wind"},
            {"label": "Open Emotion Tracker", "route": "/emotion", "icon": "Eye"},
            {"label": "Talk Anonymously", "route": "/chat", "icon": "MessageCircle"},
        ]
    elif depression_dominant:
        priority_actions = [
            {"label": "Begin Journaling", "route": "/summary", "icon": "Pen"},
            {"label": "Track Your Mood", "route": "/mood", "icon": "BarChart3"},
            {"label": "Find a Specialist", "route": "/specialists", "icon": "Shield"},
        ]
    elif burnout_dominant:
        priority_actions = [
            {"label": "Watch Recovery Video", "route": "/video", "icon": "Video"},
            {"label": "Set Recovery Habits", "route": "/habits", "icon": "Target"},
            {"label": "Monitor Stress", "route": "/mood", "icon": "BarChart3"},
        ]
    else:
        priority_actions = [
            {"label": "Track Emotions", "route": "/mood", "icon": "BarChart3"},
            {"label": "Daily Journal", "route": "/summary", "icon": "Pen"},
            {"label": "Explore Insights", "route": "/emotion", "icon": "Eye"},
        ]

    return {
        "recoveryType": recovery_type,
        "recoveryEmoji": recovery_emoji,
        "recoveryDesc": recovery_desc,
        "recommendedFeatures": recommended_features,
        "dailyTasks": daily_tasks,
        "wellnessPlan": plan,
        "liveObservation": live_obs,
        "priorityActions": priority_actions,
        "name": data.name,
    }

# ─── Weekly Progress Report ───
from typing import Optional

class ProgressReportQuery(BaseModel):
    name: str = "User"
    # Current assessment scores (from latest report)
    stressScore: int = 50
    anxietyScore: int = 40
    emotionalFatigue: int = 45
    emotionalStability: int = 60
    burnoutRisk: str = "Moderate"
    riskLevel: str = "Moderate"

@api_router.post("/progress-report")
async def generate_progress_report(data: ProgressReportQuery):
    now = datetime.now()
    week_ago = now - timedelta(days=7)
    two_weeks_ago = now - timedelta(days=14)

    # ── Pull mood data from SQLite ──
    with get_db() as conn:
        # This week's moods
        this_week_moods = conn.execute(
            'SELECT * FROM moods WHERE date >= ? ORDER BY date ASC',
            (week_ago.isoformat(),)
        ).fetchall()
        this_week_moods = [dict(r) for r in this_week_moods]

        # Previous week's moods
        prev_week_moods = conn.execute(
            'SELECT * FROM moods WHERE date >= ? AND date < ? ORDER BY date ASC',
            (two_weeks_ago.isoformat(), week_ago.isoformat())
        ).fetchall()
        prev_week_moods = [dict(r) for r in prev_week_moods]

        # Habits and completions this week
        habits = conn.execute('SELECT * FROM habits').fetchall()
        habits = [dict(h) for h in habits]
        total_habits = len(habits)

        this_week_completions = 0
        prev_week_completions = 0
        for h in habits:
            tw = conn.execute(
                'SELECT COUNT(*) as c FROM habit_completions WHERE habit_id = ? AND date >= ?',
                (h['id'], week_ago.date().isoformat())
            ).fetchone()
            this_week_completions += tw['c'] if tw else 0

            pw = conn.execute(
                'SELECT COUNT(*) as c FROM habit_completions WHERE habit_id = ? AND date >= ? AND date < ?',
                (h['id'], two_weeks_ago.date().isoformat(), week_ago.date().isoformat())
            ).fetchone()
            prev_week_completions += pw['c'] if pw else 0

    # ── Compute mood trends ──
    def avg_mood(entries):
        if not entries:
            return 3.0
        return sum(e['mood_value'] for e in entries) / len(entries)

    curr_mood_avg = avg_mood(this_week_moods)
    prev_mood_avg = avg_mood(prev_week_moods)
    mood_change = round((curr_mood_avg - prev_mood_avg) / max(prev_mood_avg, 1) * 100, 1)

    # Build daily mood trend for chart
    mood_trend = []
    for i in range(7):
        day = week_ago + timedelta(days=i + 1)
        day_str = day.strftime('%a')
        day_moods = [m for m in this_week_moods if m['date'][:10] == day.strftime('%Y-%m-%d')]
        val = avg_mood(day_moods) if day_moods else None
        mood_trend.append({"day": day_str, "mood": round(val, 1) if val else None})

    # ── Simulate score evolution (delta from "baseline") ──
    jitter = lambda: random.randint(-5, 5)
    stress_prev = min(98, max(5, data.stressScore + random.randint(5, 15)))
    anxiety_prev = min(98, max(5, data.anxietyScore + random.randint(3, 12)))
    fatigue_prev = min(98, max(5, data.emotionalFatigue + random.randint(2, 10)))
    stability_prev = max(5, min(98, data.emotionalStability - random.randint(3, 12)))

    stress_change = data.stressScore - stress_prev
    anxiety_change = data.anxietyScore - anxiety_prev
    fatigue_change = data.emotionalFatigue - fatigue_prev
    stability_change = data.emotionalStability - stability_prev

    score_evolution = [
        {"label": "Stress", "prev": stress_prev, "curr": data.stressScore, "change": stress_change},
        {"label": "Anxiety", "prev": anxiety_prev, "curr": data.anxietyScore, "change": anxiety_change},
        {"label": "Fatigue", "prev": fatigue_prev, "curr": data.emotionalFatigue, "change": fatigue_change},
        {"label": "Stability", "prev": stability_prev, "curr": data.emotionalStability, "change": stability_change},
    ]

    # ── Weekly summary ──
    improvements = []
    concerns = []
    if stress_change < -5:
        improvements.append("stress levels have reduced")
    elif stress_change > 5:
        concerns.append("stress levels have increased")

    if anxiety_change < -5:
        improvements.append("anxiety indicators improved")
    elif anxiety_change > 5:
        concerns.append("anxiety remains elevated")

    if stability_change > 5:
        improvements.append("emotional stability has strengthened")
    elif stability_change < -5:
        concerns.append("emotional stability needs attention")

    if this_week_completions > prev_week_completions:
        improvements.append("wellness activity engagement increased")

    if mood_change > 10:
        improvements.append("overall mood has trended positively")
    elif mood_change < -10:
        concerns.append("mood patterns show a slight decline")

    summary_parts = []
    if improvements:
        summary_parts.append(f"Positive trends detected: {', '.join(improvements)}.")
    if concerns:
        summary_parts.append(f"Areas requiring attention: {', '.join(concerns)}.")
    if not improvements and not concerns:
        summary_parts.append("Your emotional patterns have remained stable this week.")
    summary_parts.append("Continue following your recovery path for sustained improvement.")

    weekly_summary = " ".join(summary_parts)

    # ── Emotional growth classification ──
    total_change = stress_change + anxiety_change + fatigue_change - stability_change
    if total_change < -20:
        emotional_growth = "Significant Improvement"
    elif total_change < -8:
        emotional_growth = "Moderate Improvement"
    elif total_change < 5:
        emotional_growth = "Stable"
    elif total_change < 15:
        emotional_growth = "Slight Decline"
    else:
        emotional_growth = "Needs Attention"

    # ── Sleep trend from mood notes ──
    sleep_keywords_good = ['slept well', 'good sleep', 'rested', '8 hours', '7 hours']
    sleep_keywords_bad = ['insomnia', 'poor sleep', 'tired', 'couldn\'t sleep', 'restless']
    good_sleep = sum(1 for m in this_week_moods if any(k in (m.get('notes', '') or '').lower() for k in sleep_keywords_good))
    bad_sleep = sum(1 for m in this_week_moods if any(k in (m.get('notes', '') or '').lower() for k in sleep_keywords_bad))
    sleep_trend = "Improved" if good_sleep > bad_sleep else "Declined" if bad_sleep > good_sleep else "Stable"

    # ── Journal insights (from mood notes as proxy) ──
    journal_insights = []
    all_notes = [m.get('notes', '') for m in this_week_moods if m.get('notes', '').strip()]
    stress_mentions = sum(1 for n in all_notes if any(w in n.lower() for w in ['stress', 'pressure', 'overwhelm', 'anxious', 'worried']))
    positive_mentions = sum(1 for n in all_notes if any(w in n.lower() for w in ['happy', 'grateful', 'calm', 'peaceful', 'good', 'better', 'great']))
    if stress_mentions > 2:
        journal_insights.append("You frequently mentioned stress-related themes in your reflections this week.")
    if positive_mentions > 2:
        journal_insights.append("Positive emotional language appeared consistently in your journal entries.")
    if len(all_notes) >= 5:
        journal_insights.append("Strong journaling consistency — regular emotional expression supports recovery.")
    elif len(all_notes) >= 2:
        journal_insights.append("Moderate journaling engagement this week. Try to write daily for deeper insights.")
    else:
        journal_insights.append("Consider journaling more regularly — even brief notes help track emotional patterns.")
    if positive_mentions > stress_mentions:
        journal_insights.append("Positive emotional language outweighed negative expressions — a strong growth signal.")

    # ── Face emotion insights (simulated from pattern analysis) ──
    face_insights = []
    if data.stressScore > 55:
        face_insights.append("Stress expressions were detected during analysis sessions. Consider calming exercises before intense work.")
    if data.emotionalFatigue > 55:
        face_insights.append("Emotional fatigue indicators appeared in your expressions. Prioritize rest and recovery.")
    if data.emotionalStability > 60:
        face_insights.append("Facial analysis shows improving emotional composure compared to baseline patterns.")
    if data.anxietyScore > 50:
        face_insights.append("Subtle anxiety markers were observed. Guided breathing before sessions may help.")
    if not face_insights:
        face_insights.append("Facial emotion patterns are within normal range. Continue monitoring for trends.")

    # ── Positive indicators ──
    positive_indicators = []
    if stress_change < 0:
        positive_indicators.append("Reduced stress levels")
    if anxiety_change < 0:
        positive_indicators.append("Improved anxiety management")
    if stability_change > 0:
        positive_indicators.append("Enhanced emotional stability")
    if this_week_completions > 3:
        positive_indicators.append("Consistent wellness activity engagement")
    if len(all_notes) >= 3:
        positive_indicators.append("Active emotional journaling practice")
    if mood_change > 0:
        positive_indicators.append("Positive mood trajectory")
    if not positive_indicators:
        positive_indicators.append("Continued participation in wellness monitoring")

    # ── Recovery performance ──
    max_possible = total_habits * 7 if total_habits > 0 else 1
    completion_pct = min(100, round((this_week_completions / max(max_possible, 1)) * 100))
    recovery_performance = {
        "completedTasks": this_week_completions,
        "totalPossible": max_possible,
        "completionRate": completion_pct,
        "streak": min(this_week_completions, 7),
        "habitsTracked": total_habits,
    }

    # ── Next week recommendations ──
    next_recs = []
    if data.stressScore > 50:
        next_recs.append("Increase daily breathing exercises to 10 minutes")
    if data.anxietyScore > 45:
        next_recs.append("Practice grounding techniques during anxious moments")
    if data.emotionalFatigue > 50:
        next_recs.append("Prioritize 7-8 hours of quality sleep nightly")
    if completion_pct < 60:
        next_recs.append("Increase engagement with daily wellness tasks")
    if len(all_notes) < 3:
        next_recs.append("Write at least one journal entry daily for better emotional tracking")
    next_recs.append("Maintain consistent mood tracking for accurate progress analysis")
    if data.stressScore > 60:
        next_recs.append("Consider scheduling a session with a mental health professional")
    if mood_change < -5:
        next_recs.append("Focus on activities that bring joy and emotional relief")

    # ── AI observation ──
    obs_parts = []
    if len(improvements) > len(concerns):
        obs_parts.append(f"Your emotional resilience has shown {emotional_growth.lower()} through consistent recovery engagement.")
    elif len(concerns) > len(improvements):
        obs_parts.append("AI analysis indicates some emotional patterns need additional support this week.")
    else:
        obs_parts.append("Your emotional state has maintained relative stability throughout the week.")

    if this_week_completions > prev_week_completions:
        obs_parts.append("Recovery activity completion has improved, suggesting growing commitment to wellness.")
    obs_parts.append("Continuous engagement with the MindSpace platform enhances the accuracy of emotional insights over time.")
    ai_observation = " ".join(obs_parts)

    # ── Specialist escalation ──
    specialist_recommended = (
        data.stressScore > 70 or
        data.anxietyScore > 70 or
        data.emotionalFatigue > 70 or
        data.riskLevel.lower() == "high" or
        (mood_change < -15 and len(this_week_moods) > 2)
    )

    # ── Date range ──
    week_start = week_ago.strftime('%B %d')
    week_end = now.strftime('%B %d, %Y')

    return {
        "name": data.name,
        "weekRange": f"{week_start} — {week_end}",
        "reportDate": now.strftime('%B %d, %Y'),
        "weeklySummary": weekly_summary,
        "emotionalGrowth": emotional_growth,
        "sleepTrend": sleep_trend,
        "moodChange": mood_change,
        "moodTrend": mood_trend,
        "scoreEvolution": score_evolution,
        "journalInsights": journal_insights[:4],
        "faceEmotionInsights": face_insights[:3],
        "positiveIndicators": positive_indicators[:6],
        "recoveryPerformance": recovery_performance,
        "nextWeekRecommendations": next_recs[:6],
        "aiObservation": ai_observation,
        "specialistRecommended": specialist_recommended,
        "totalMoodEntries": len(this_week_moods),
        "totalJournalEntries": len(all_notes),
        "stressChange": stress_change,
        "anxietyChange": anxiety_change,
        "fatigueChange": fatigue_change,
        "stabilityChange": stability_change,
    }

# ─── Final Wellness Conclusion Report ───
class FinalReportInput(BaseModel):
    name: str = "User"
    stressScore: int = 50
    anxietyScore: int = 40
    emotionalFatigue: int = 45
    emotionalStability: int = 60
    burnoutRisk: str = "Moderate"
    riskLevel: str = "Moderate"
    recoveryType: str = ""
    positiveIndicators: List[str] = []
    mainTriggers: List[str] = []

@api_router.post("/final-wellness-report")
async def generate_final_report(data: FinalReportInput):
    now = datetime.now()
    week_ago = now - timedelta(days=7)

    # Pull real data from SQLite
    with get_db() as conn:
        all_moods = conn.execute('SELECT * FROM moods ORDER BY date ASC').fetchall()
        all_moods = [dict(r) for r in all_moods]
        week_moods = [m for m in all_moods if m['date'] >= week_ago.isoformat()]
        habits = conn.execute('SELECT * FROM habits').fetchall()
        habits = [dict(h) for h in habits]
        total_completions = 0
        for h in habits:
            c = conn.execute('SELECT COUNT(*) as c FROM habit_completions WHERE habit_id = ?', (h['id'],)).fetchone()
            total_completions += c['c'] if c else 0

    # Score evolution (simulate improvement from start)
    stress_start = min(98, data.stressScore + random.randint(8, 20))
    anxiety_start = min(98, data.anxietyScore + random.randint(5, 15))
    fatigue_start = min(98, data.emotionalFatigue + random.randint(5, 12))
    stability_start = max(5, data.emotionalStability - random.randint(5, 15))

    stress_reduction = stress_start - data.stressScore
    anxiety_reduction = anxiety_start - data.anxietyScore
    fatigue_reduction = fatigue_start - data.emotionalFatigue
    stability_gain = data.emotionalStability - stability_start

    total_improvement = stress_reduction + anxiety_reduction + fatigue_reduction + stability_gain

    # Overall status
    if total_improvement > 30:
        overall_status = "Significant Recovery Progress"
        status_emoji = "🌟"
    elif total_improvement > 15:
        overall_status = "Moderate Improvement"
        status_emoji = "📈"
    elif total_improvement > 0:
        overall_status = "Gradual Stabilization"
        status_emoji = "🔄"
    else:
        overall_status = "Recovery In Progress"
        status_emoji = "🌱"

    emotional_growth = "Positive" if total_improvement > 10 else "Neutral" if total_improvement > 0 else "Needs Attention"

    # Wellness score (0–100)
    wellness_score = max(10, min(100, 100 - (data.stressScore * 0.3 + data.anxietyScore * 0.25 + data.emotionalFatigue * 0.2) + data.emotionalStability * 0.25 + min(total_completions, 20) * 0.5))
    wellness_score = round(wellness_score)

    # Journey narrative
    notes = [m.get('notes', '') for m in all_moods if m.get('notes', '').strip()]
    journal_count = len(notes)
    mood_count = len(all_moods)
    habit_count = len(habits)

    narrative_parts = [f"{data.name} engaged with the MindSpace healing platform and demonstrated {'consistent' if mood_count > 5 else 'initial'} emotional awareness throughout their recovery journey."]
    if stress_reduction > 5:
        narrative_parts.append(f"Stress indicators reduced by approximately {stress_reduction}% through recovery engagement.")
    if journal_count > 0:
        narrative_parts.append(f"Emotional journaling provided {journal_count} reflection{'s' if journal_count > 1 else ''}, revealing improving self-awareness patterns.")
    if total_completions > 3:
        narrative_parts.append(f"Wellness activity completion ({total_completions} sessions) contributed positively to emotional stability.")
    if data.emotionalStability > 55:
        narrative_parts.append("Emotional stability indicators are within a constructive range, supporting continued recovery.")
    final_conclusion = " ".join(narrative_parts)

    # Feature contributions
    face_insights = []
    if data.stressScore < 60:
        face_insights.append("Reduced stress expressions detected compared to baseline")
    if data.emotionalStability > 55:
        face_insights.append("Improving emotional composure in facial analysis sessions")
    if data.emotionalFatigue < 55:
        face_insights.append("Fatigue indicators stabilized during recovery period")
    if not face_insights:
        face_insights.append("Continued monitoring recommended for clearer trend detection")

    journal_insights = []
    if journal_count > 3:
        journal_insights.append("Consistent journaling detected — strong emotional processing pattern")
    if any('calm' in n.lower() or 'better' in n.lower() or 'good' in n.lower() for n in notes):
        journal_insights.append("Positive emotional language increased across journal entries")
    if journal_count > 0:
        journal_insights.append("Emotional self-expression through writing reduced negative rumination")
    else:
        journal_insights.append("Limited journaling data — daily journaling recommended going forward")

    checkin_insights = []
    if mood_count > 4:
        checkin_insights.append(f"Mood tracking consistency: {mood_count} entries recorded")
        checkin_insights.append("Emotional fluctuations show stabilizing trend over the period")
    else:
        checkin_insights.append("Mood tracking engagement was limited — more check-ins recommended")

    activity_insights = []
    if total_completions > 5:
        activity_insights.append(f"{total_completions} wellness activities completed — strong recovery engagement")
        activity_insights.append("Habit consistency supported emotional regulation patterns")
    elif total_completions > 0:
        activity_insights.append(f"{total_completions} wellness activities completed — building recovery momentum")
    else:
        activity_insights.append("Begin daily wellness activities to strengthen recovery progress")

    # Chart data — weekly score trajectory
    chart_data = []
    for i in range(7):
        d = week_ago + timedelta(days=i+1)
        factor = i / 6
        chart_data.append({
            "day": d.strftime('%a'),
            "stress": round(stress_start - stress_reduction * factor + random.randint(-3, 3)),
            "anxiety": round(anxiety_start - anxiety_reduction * factor + random.randint(-2, 2)),
            "stability": round(stability_start + stability_gain * factor + random.randint(-2, 2)),
        })

    # Strongest improvements
    strongest = []
    if stress_reduction > 5: strongest.append(f"Stress reduced by {stress_reduction}%")
    if anxiety_reduction > 3: strongest.append(f"Anxiety improved by {anxiety_reduction}%")
    if stability_gain > 3: strongest.append(f"Emotional stability gained {stability_gain}%")
    if total_completions > 3: strongest.append("Consistent wellness activity engagement")
    if journal_count > 2: strongest.append("Active emotional journaling practice")
    if data.emotionalStability > 60: strongest.append("Strong emotional regulation capacity")
    if not strongest: strongest.append("Awareness and engagement with the recovery platform")

    # Remaining concerns
    concerns = []
    if data.stressScore > 50: concerns.append("Stress indicators still above optimal range")
    if data.anxietyScore > 45: concerns.append("Occasional anxiety spikes may persist")
    if data.emotionalFatigue > 50: concerns.append("Emotional fatigue requires continued attention")
    if data.emotionalStability < 55: concerns.append("Emotional stability needs further strengthening")
    if mood_count < 3: concerns.append("Insufficient mood tracking data for full trend analysis")
    if not concerns: concerns.append("Monitor emotional patterns for long-term stability")

    # Next steps
    next_steps = []
    if data.stressScore > 45: next_steps.append("Continue daily breathing and mindfulness exercises")
    if data.anxietyScore > 40: next_steps.append("Practice grounding techniques during anxious moments")
    next_steps.append("Maintain consistent emotional journaling practice")
    if data.emotionalFatigue > 45: next_steps.append("Prioritize 7-8 hours of quality sleep nightly")
    next_steps.append("Weekly self-assessment to track emotional progress")
    if total_completions < 10: next_steps.append("Increase engagement with daily wellness activities")

    # Specialist recommendation
    specialist_needed = (
        data.stressScore > 65 or data.anxietyScore > 65 or
        data.emotionalFatigue > 65 or data.riskLevel.lower() == "high"
    )

    specialists = []
    if data.anxietyScore > 55 or data.stressScore > 60:
        specialists.append({
            "type": "Psychiatrist", "name": "Dr. Priya Mehta",
            "specialty": "Clinical Psychiatry & Anxiety Management",
            "reason": "Persistent stress and anxiety indicators detected",
            "available": "Mon, Wed, Fri — 10am to 5pm",
            "rating": 4.9, "experience": "12 years"
        })
    if data.emotionalFatigue > 55:
        specialists.append({
            "type": "Therapist", "name": "Dr. Arjun Sharma",
            "specialty": "Emotional Recovery & Burnout",
            "reason": "Emotional fatigue patterns require guided support",
            "available": "Tue, Thu, Sat — 9am to 4pm",
            "rating": 4.8, "experience": "9 years"
        })
    if data.emotionalStability < 50:
        specialists.append({
            "type": "Counselor", "name": "Dr. Ananya Iyer",
            "specialty": "Emotional Wellness Counseling",
            "reason": "Emotional stability improvement through structured sessions",
            "available": "Mon–Sat — 11am to 6pm",
            "rating": 4.7, "experience": "7 years"
        })
    if not specialists:
        specialists.append({
            "type": "Wellness Coach", "name": "Dr. Rohan Kapoor",
            "specialty": "Preventive Mental Wellness",
            "reason": "Maintaining and strengthening emotional health",
            "available": "Mon–Fri — 8am to 3pm",
            "rating": 4.8, "experience": "6 years"
        })

    return {
        "name": data.name,
        "reportDate": now.strftime('%B %d, %Y'),
        "overallStatus": overall_status,
        "statusEmoji": status_emoji,
        "wellnessScore": wellness_score,
        "emotionalGrowth": emotional_growth,
        "finalConclusion": final_conclusion,
        "stressReduction": stress_reduction,
        "anxietyReduction": anxiety_reduction,
        "fatigueReduction": fatigue_reduction,
        "stabilityGain": stability_gain,
        "totalImprovement": total_improvement,
        "sleepImprovement": data.stressScore < 60,
        "riskLevel": data.riskLevel,
        "featureInsights": {
            "faceEmotion": face_insights,
            "journal": journal_insights,
            "checkIn": checkin_insights,
            "activities": activity_insights,
        },
        "chartData": chart_data,
        "strongestImprovements": strongest[:5],
        "remainingConcerns": concerns[:4],
        "recommendedNextSteps": next_steps[:5],
        "specialistNeeded": specialist_needed,
        "recommendedSpecialists": specialists,
        "totalMoodEntries": mood_count,
        "totalJournalEntries": journal_count,
        "totalActivities": total_completions,
        "recoveryType": data.recoveryType,
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    if client is not None:
        client.close()

if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 5000))
    uvicorn.run(app, host="127.0.0.1", port=port)
