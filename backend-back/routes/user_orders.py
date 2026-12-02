from flask import Blueprint, current_app, request

from services.user_order_service import create_order, get_order_detail, get_order_history, get_order_status
from services.message_service import send_whatsapp_and_log


user_orders_bp = Blueprint('user_orders', __name__)


@user_orders_bp.post('/create')
def create():
    payload = request.get_json(silent=True) or {}
    user_id = payload.get('user_id')
    payment_type = payload.get('payment_type') or 'COD'
    if not user_id:
        return {"message": "user_id is required"}, 400
    try:
        order = create_order(current_app.db, user_id=user_id, payment_type=payment_type)
        # On COD or WhatsApp flows, send admin notification
        if payment_type.upper() in ('COD', 'WHATSAPP'):
            # Fetch user profile for message
            user = current_app.db.users.find_one({'_id': order and order.get('_id') and None})  # placeholder, fetch below
            try:
                # Try to fetch user by string id if available
                if user_id:
                    from bson import ObjectId
                    oid = ObjectId(user_id) if len(str(user_id)) == 24 else None
                    if oid is not None:
                        user = current_app.db.users.find_one({'_id': oid})
                if not user:
                    user = current_app.db.users.find_one({'_id': user_id}) or current_app.db.users.find_one({'email': user_id})
            except Exception:
                user = None
            # Log/send
            send_whatsapp_and_log(
                current_app.db,
                app_config=current_app.config,
                user=user,
                order=order,
                note='New order placed',
            )
        return order, 201
    except ValueError as e:
        return {"message": str(e)}, 400


@user_orders_bp.get('/status/<order_id>')
def status(order_id: str):
    try:
        data = get_order_status(current_app.db, order_id=order_id)
        return data, 200
    except ValueError as e:
        return {"message": str(e)}, 400


@user_orders_bp.get('/detail/<order_id>')
def detail(order_id: str):
    try:
        data = get_order_detail(current_app.db, order_id=order_id)
        return data, 200
    except ValueError as e:
        return {"message": str(e)}, 400


@user_orders_bp.get('/history')
def history():
    user_id = request.args.get('user_id') or (request.get_json(silent=True) or {}).get('user_id')
    if not user_id:
        return {"message": "user_id is required"}, 400
    limit = request.args.get('limit', default=50, type=int)
    skip = request.args.get('skip', default=0, type=int)
    data = get_order_history(current_app.db, user_id=user_id, limit=limit, skip=skip)
    return data, 200

