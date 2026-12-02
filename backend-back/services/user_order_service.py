from typing import Any, Dict, Optional

from bson import ObjectId

from models.cart_model import get_collection as get_cart_collection
from models.order_model import ensure_indexes, get_collection as get_order_collection, new_order_document, serialize_order


def _compute_totals(cart: Dict[str, Any]) -> Dict[str, Any]:
    items = cart.get('items') or []
    total_items = 0
    total_amount = 0.0
    for it in items:
        try:
            qty = int(it.get('quantity') or 0)
            subtotal = float(it.get('subtotal') or 0)
        except (TypeError, ValueError):
            qty = 0
            subtotal = 0.0
        total_items += qty
        total_amount += subtotal
    return {
        'total_items': int(total_items),
        'total_amount': round(total_amount, 2),
    }


def create_order(db, *, user_id: str, payment_type: str = 'COD') -> Dict[str, Any]:
    ensure_indexes(db)
    cart_col = get_cart_collection(db)
    order_col = get_order_collection(db)

    cart = cart_col.find_one({'user_id': str(user_id).strip()})
    if not cart or not (cart.get('items') or []):
        raise ValueError('cart is empty')

    totals = _compute_totals(cart)
    order_doc = new_order_document(
        user_id=user_id,
        items=cart.get('items') or [],
        total_items=totals['total_items'],
        total_amount=totals['total_amount'],
        payment_type=payment_type or 'COD',
        status='Pending',
    )

    res = order_col.insert_one(order_doc)
    created = order_col.find_one({'_id': res.inserted_id})

    # Clear cart after creating order
    cart_col.update_one({'_id': cart['_id']}, {
        '$set': {'items': [], 'total_amount': 0.0}
    })

    return serialize_order(created)


def get_order_status(db, *, order_id: str) -> Dict[str, Any]:
    col = get_order_collection(db)
    try:
        _id = ObjectId(order_id)
    except Exception:
        raise ValueError('invalid order_id')
    doc = col.find_one({'_id': _id})
    if not doc:
        raise ValueError('order not found')
    data = serialize_order(doc)
    return {'_id': data['_id'], 'status': data.get('status')}


def get_order_detail(db, *, order_id: str) -> Dict[str, Any]:
    col = get_order_collection(db)
    try:
        _id = ObjectId(order_id)
    except Exception:
        raise ValueError('invalid order_id')
    doc = col.find_one({'_id': _id})
    if not doc:
        raise ValueError('order not found')
    return serialize_order(doc)


def get_order_history(db, *, user_id: str, limit: int = 50, skip: int = 0) -> Dict[str, Any]:
    col = get_order_collection(db)
    items = list(col.find({'user_id': str(user_id).strip()}).sort('created_at', -1).skip(skip).limit(limit))
    return {'items': [serialize_order(x) for x in items]}

