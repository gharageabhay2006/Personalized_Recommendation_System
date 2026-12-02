from flask import Blueprint, current_app, request

from services.message_service import list_messages
from services.admin_service import get_all_messages


admin_messages_bp = Blueprint('admin_messages', __name__)


@admin_messages_bp.get('/')
def list_logs():
    limit = request.args.get('limit', default=50, type=int)
    skip = request.args.get('skip', default=0, type=int)
    data = list_messages(current_app.db, limit=limit, skip=skip)
    return data, 200

# ➤ View user order notifications/messages