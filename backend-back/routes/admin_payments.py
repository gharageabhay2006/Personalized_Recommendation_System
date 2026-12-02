from flask import Blueprint, current_app


admin_payments_bp = Blueprint('admin_payments', __name__)


@admin_payments_bp.get('/')
def list_payments():
    items = list(current_app.db.payments.find().limit(50))
    for item in items:
        item['_id'] = str(item['_id'])
    return {"items": items}, 200


