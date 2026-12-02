from flask import Blueprint, current_app, request

from services.cart_service import add_to_cart, update_cart, remove_from_cart, view_cart


user_cart_bp = Blueprint('user_cart', __name__)


@user_cart_bp.get('/view')
def view():
    user_id = request.args.get('user_id') or (request.get_json(silent=True) or {}).get('user_id')
    if not user_id:
        return {"message": "user_id is required"}, 400
    cart = view_cart(current_app.db, user_id)
    return cart, 200


@user_cart_bp.post('/add')
def add():
    payload = request.get_json(silent=True) or {}
    user_id = payload.get('user_id')
    product_id = payload.get('product_id')
    qty = payload.get('qty') or payload.get('quantity') or 1
    if not user_id or not product_id:
        return {"message": "user_id and product_id are required"}, 400
    try:
        cart = add_to_cart(current_app.db, user_id, product_id, qty)
        return cart, 200
    except ValueError as e:
        return {"message": str(e)}, 400


@user_cart_bp.put('/update')
def update():
    payload = request.get_json(silent=True) or {}
    user_id = payload.get('user_id')
    product_id = payload.get('product_id')
    qty = payload.get('qty') or payload.get('quantity')
    if not user_id or not product_id or qty is None:
        return {"message": "user_id, product_id and qty are required"}, 400
    try:
        cart = update_cart(current_app.db, user_id, product_id, qty)
        return cart, 200
    except ValueError as e:
        return {"message": str(e)}, 400


@user_cart_bp.delete('/remove')
def remove():
    payload = request.get_json(silent=True) or {}
    user_id = payload.get('user_id')
    product_id = payload.get('product_id')
    if not user_id or not product_id:
        return {"message": "user_id and product_id are required"}, 400
    try:
        cart = remove_from_cart(current_app.db, user_id, product_id)
        return cart, 200
    except ValueError as e:
        return {"message": str(e)}, 400

