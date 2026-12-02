from typing import Optional

from flask import jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from pymongo import MongoClient


cors = CORS(resources={r"/api/*": {"origins": "*"}})
jwt = JWTManager()


def init_db(app) -> None:
    uri = app.config.get('MONGO_URI')
    client: Optional[MongoClient] = MongoClient(uri)
    app.mongo_client = client
    try:
        db = client.get_default_database()
    except Exception:
        db = None
    if db is None:
        db = client.get_database('cafe')
    app.db = db


def init_jwt_error_handlers(app) -> None:
    """Initialize JWT error handlers to prevent 422 errors"""
    
    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        print(f"JWT Error: Token expired - {jwt_payload}")
        return jsonify({"message": "Token has expired"}), 401
    
    @jwt.invalid_token_loader
    def invalid_token_callback(error):
        print(f"JWT Error: Invalid token - {error}")
        return jsonify({"message": "Invalid token"}), 401
    
    @jwt.unauthorized_loader
    def missing_token_callback(error):
        print(f"JWT Error: Missing token - {error}")
        return jsonify({"message": "Authorization token is required"}), 401
    
    @jwt.needs_fresh_token_loader
    def token_not_fresh_callback(jwt_header, jwt_payload):
        print(f"JWT Error: Token not fresh - {jwt_payload}")
        return jsonify({"message": "Fresh token required"}), 401
    
    @jwt.revoked_token_loader
    def revoked_token_callback(jwt_header, jwt_payload):
        print(f"JWT Error: Token revoked - {jwt_payload}")
        return jsonify({"message": "Token has been revoked"}), 401


