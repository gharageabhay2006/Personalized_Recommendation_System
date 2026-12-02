import os
from flask import Blueprint, request
from dotenv import load_dotenv
from pymongo import MongoClient


# Load environment variables (for MONGO_URI)
load_dotenv()
MONGO_URI = os.getenv('MONGO_URI', 'mongodb://localhost:27017/cafe')

# Initialize Mongo client and admins collection
mongo_client = MongoClient(MONGO_URI)
try:
    db = mongo_client.get_default_database()
except Exception:
    db = None
if db is None:
    db = mongo_client.get_database('cafe')
admins_col = db.get_collection('admins')

# Hardcoded admin credentials (seed into collection if not present)
HARDCODED_ADMIN_USERNAME = 'admin'
HARDCODED_ADMIN_PASSWORD = 'admin123'

# Ensure there is at least one admin with hardcoded credentials
admins_col.update_one(
    {"username": HARDCODED_ADMIN_USERNAME},
    {"$setOnInsert": {"username": HARDCODED_ADMIN_USERNAME, "password": HARDCODED_ADMIN_PASSWORD}},
    upsert=True,
)


admin_auth_bp = Blueprint('admin_auth', __name__)


@admin_auth_bp.post('/login')
def login_admin():
    payload = request.get_json(silent=True) or {}
    username = payload.get('username')
    password = payload.get('password')

    if not username or not password:
        return {"message": "username and password are required"}, 400

    # Validate against admins collection
    admin_doc = admins_col.find_one({"username": username})
    if not admin_doc or admin_doc.get('password') != password:
        return {"message": "invalid credentials"}, 401

    return {"message": "Login successful", "user": username}, 200


@admin_auth_bp.post('/logout')
def logout_admin():
    # With JWT stateless tokens, implement blacklist if needed
    return {"message": "logged out"}, 200

@admin_auth_bp.post('/signup')
def signup_admin():
    payload = request.get_json(silent=True) or {}
    username = payload.get('username')
    password = payload.get('password')
    if not username or not password:
        return {"message": "username and password are required"}, 400
    if admins_col.find_one({"username": username}):
        return {"message": "username exists"}, 400
    admins_col.insert_one({"username": username, "password": password})
    return {"message": "Admin created", "user": username}, 201


