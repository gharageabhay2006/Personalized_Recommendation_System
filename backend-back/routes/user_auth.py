from flask import Blueprint, current_app, request

from services.user_service import register_user, login_user, update_user


user_auth_bp = Blueprint('user_auth', __name__)


@user_auth_bp.post('/register')
def register():
    payload = request.get_json(silent=True) or {}
    try:
        created = register_user(current_app.db, payload)
        return created, 201
    except ValueError as e:
        return {"message": str(e)}, 400


@user_auth_bp.post('/login')
def login():
    payload = request.get_json(silent=True) or {}
    try:
        user = login_user(current_app.db, payload)
        return user, 200
    except ValueError as e:
        return {"message": str(e)}, 401


@user_auth_bp.put('/update')
def update():
    payload = request.get_json(silent=True) or {}
    try:
        updated = update_user(current_app.db, payload)
        return updated, 200
    except ValueError as e:
        return {"message": str(e)}, 400

