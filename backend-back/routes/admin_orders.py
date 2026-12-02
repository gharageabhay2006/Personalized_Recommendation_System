from flask import Blueprint, current_app, request

from services.order_service import fetch_all_orders, update_order_status, delete_order, get_order_by_id
from services.admin_service import get_admin_stats


admin_orders_bp = Blueprint('admin_orders', __name__)


@admin_orders_bp.get('/')
def list_orders():
    limit = request.args.get('limit', default=50, type=int)
    skip = request.args.get('skip', default=0, type=int)
    items = fetch_all_orders(current_app.db, limit=limit, skip=skip)
    return {"items": items}, 200


@admin_orders_bp.get('/<order_id>')
def get_order(order_id: str):
    order = get_order_by_id(current_app.db, order_id=order_id)
    if not order:
        return {"message": "not found"}, 404
    return order, 200


@admin_orders_bp.put('/<order_id>/status')
def update_status(order_id: str):
    payload = request.get_json(silent=True) or {}
    status = (payload.get('status') or '').strip()
    if status not in ('Accepted', 'Denied'):
        return {"message": "status must be Accepted or Denied"}, 400
    
    updated_order = update_order_status(current_app.db, order_id=order_id, status=status)
    if not updated_order:
        return {"message": "not found"}, 404
    return updated_order, 200


@admin_orders_bp.delete('/<order_id>')
def delete_order_route(order_id: str):
    success = delete_order(current_app.db, order_id=order_id)
    if not success:
        return {"message": "not found"}, 404
    return {"deleted": True}, 200


@admin_orders_bp.get('/stats')
def get_stats():
    """Get admin dashboard statistics"""
    stats = get_admin_stats(current_app.db)
    return stats, 200

