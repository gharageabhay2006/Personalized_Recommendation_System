from flask import Blueprint, current_app, request

from services.user_payment_service import confirm_payment, get_payment_status, initiate_payment
from services.message_service import send_whatsapp_and_log


user_payments_bp = Blueprint('user_payments', __name__)


@user_payments_bp.post('/initiate')
def initiate():
    payload = request.get_json(silent=True) or {}
    user_id = payload.get('user_id')
    order_id = payload.get('order_id')
    method = payload.get('method')  # 'online' | 'offline'
    if not user_id:
        return {"message": "user_id is required"}, 400
    if not order_id:
        return {"message": "order_id is required"}, 400
    if not method:
        return {"message": "method is required"}, 400
    try:
        stripe_secret_key = current_app.config.get('STRIPE_SECRET_KEY')
        data = initiate_payment(
            current_app.db,
            order_id=order_id,
            user_id=user_id,
            method=method,
            stripe_secret_key=stripe_secret_key,
        )
        return data, 201
    except ValueError as e:
        return {"message": str(e)}, 400


@user_payments_bp.post('/confirm')
def confirm():
    payload = request.get_json(silent=True) or {}
    order_id = payload.get('order_id')
    outcome = payload.get('outcome')  # 'succeeded' | 'failed' | 'canceled'
    provider_payment_intent_id = payload.get('provider_payment_intent_id')
    if not order_id:
        return {"message": "order_id is required"}, 400
    if not outcome:
        return {"message": "outcome is required"}, 400
    try:
        data = confirm_payment(
            current_app.db,
            order_id=order_id,
            provider_payment_intent_id=provider_payment_intent_id,
            outcome=outcome,
        )
        # Notify admin on successful online payment
        if outcome == 'succeeded':
            orders = current_app.db.orders
            doc = orders.find_one({'_id': __import__('bson').ObjectId(order_id)}) if len(str(order_id)) == 24 else orders.find_one({'_id': order_id})
            user = None
            if doc:
                # Try to fetch user by user_id string
                uid = doc.get('user_id')
                try:
                    from bson import ObjectId
                    oid = ObjectId(uid) if uid and len(str(uid)) == 24 else None
                    if oid is not None:
                        user = current_app.db.users.find_one({'_id': oid})
                except Exception:
                    user = current_app.db.users.find_one({'_id': uid}) or current_app.db.users.find_one({'email': uid})
            send_whatsapp_and_log(
                current_app.db,
                app_config=current_app.config,
                user=user,
                order=doc,
                note='Online payment succeeded',
            )
        return data, 200
    except ValueError as e:
        return {"message": str(e)}, 400


@user_payments_bp.get('/status/<order_id>')
def status(order_id: str):
    try:
        data = get_payment_status(current_app.db, order_id=order_id)
        return data, 200
    except ValueError as e:
        return {"message": str(e)}, 400
