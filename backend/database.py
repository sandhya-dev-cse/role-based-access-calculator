import os
from pathlib import Path
from pymongo import MongoClient
from dotenv import load_dotenv

# Get the folder where database.py is located
BASE_DIR = Path(__file__).resolve().parent

# Explicitly load backend/.env
load_dotenv(BASE_DIR / ".env")

MONGODB_URL = os.getenv("MONGODB_URL")

if not MONGODB_URL:
    raise ValueError("MONGODB_URL is not loaded from backend/.env")

client = MongoClient(
    MONGODB_URL,
    serverSelectionTimeoutMS=10000,
    connectTimeoutMS=10000,
    socketTimeoutMS=20000
)

db = client["role_based_calculator"]

users_collection = db["users"]
calculations_collection = db["calculations"]