from flask import Blueprint, current_app, request

from services.admin_service import get_all_users, delete_user_by_admin, get_user_by_id


admin_users_bp = Blueprint('admin_users', __name__)


@admin_users_bp.get('/')
def list_users():
    limit = request.args.get('limit', default=50, type=int)
    skip = request.args.get('skip', default=0, type=int)
    items = get_all_users(current_app.db, limit=limit, skip=skip)
    return {'items': items}, 200


@admin_users_bp.get('/<user_id>')
def get_user(user_id: str):
    user = get_user_by_id(current_app.db, user_id=user_id)
    if not user:
        return {'message': 'not found'}, 404
    return user, 200


@admin_users_bp.delete('/<user_id>')
def delete_user(user_id: str):
    success = delete_user_by_admin(current_app.db, user_id=user_id)
    if not success:
        return {'message': 'not found'}, 404
    return {'deleted': True}, 200


