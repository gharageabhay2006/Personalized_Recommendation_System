from typing import Any, Dict, List, Optional

from bson import ObjectId

from models.cart_model import ensure_indexes, get_collection as get_cart_collection, new_cart_document, serialize_cart
from models.product_model import get_collection as get_product_collection


def _compute_total(items: List[Dict[str, Any]]) -> float:
    total = 0.0
    for it in items:
        try:
            subtotal = float(it.get('subtotal') or 0)
        except (TypeError, ValueError):
            subtotal = 0.0
        total += subtotal
    return round(total, 2)


def _find_or_create_cart(db, user_id: str) -> Dict[str, Any]:
    ensure_indexes(db)
    col = get_cart_collection(db)
    cart = col.find_one({'user_id': str(user_id).strip()})
    if cart:
        return cart
    doc = new_cart_document(user_id)
    res = col.insert_one(doc)
    return col.find_one({'_id': res.inserted_id})


def view_cart(db, user_id: str) -> Dict[str, Any]:
    col = get_cart_collection(db)
    cart = col.find_one({'user_id': str(user_id).strip()})
    if not cart:
        cart = new_cart_document(user_id)
    return serialize_cart(cart)


def add_to_cart(db, user_id: str, product_id: str, qty: int) -> Dict[str, Any]:
    if qty is None:
        qty = 1
    try:
        qty = int(qty)
    except (TypeError, ValueError):
        qty = 1
    if qty <= 0:
        qty = 1

    product_col = get_product_collection(db)
    try:
        pid = ObjectId(product_id)
    except Exception:
        raise ValueError('invalid product_id')
    product = product_col.find_one({'_id': pid})
    if not product:
        raise ValueError('product not found')

    cart_col = get_cart_collection(db)
    cart = _find_or_create_cart(db, user_id)

    items = cart.get('items') or []
    found = None
    for it in items:
        if str(it.get('product_id')) == str(pid):
            found = it
            break

    price = float(product.get('price') or 0)
    if found:
        new_qty = int(found.get('quantity', 0)) + qty
        if new_qty <= 0:
            new_qty = 1
        found['quantity'] = new_qty
        found['price'] = price
        found['product_name'] = product.get('name')
        found['subtotal'] = round(price * new_qty, 2)
    else:
        items.append({
            'product_id': pid,
            'product_name': product.get('name'),
            'quantity': qty,
            'price': price,
            'subtotal': round(price * qty, 2),
        })

    total_amount = _compute_total(items)
    cart_col.update_one({'_id': cart['_id']}, {
        '$set': {
            'items': items,
            'total_amount': total_amount,
        }
    })

    updated = cart_col.find_one({'_id': cart['_id']})
    return serialize_cart(updated)


def update_cart(db, user_id: str, product_id: str, qty: int) -> Dict[str, Any]:
    try:
        qty = int(qty)
    except (TypeError, ValueError):
        raise ValueError('qty must be an integer')
    if qty <= 0:
        raise ValueError('qty must be greater than 0')

    cart_col = get_cart_collection(db)
    cart = _find_or_create_cart(db, user_id)

    try:
        pid = ObjectId(product_id)
    except Exception:
        raise ValueError('invalid product_id')

    # Ensure product exists to refresh price/name
    product = get_product_collection(db).find_one({'_id': pid})
    if not product:
        raise ValueError('product not found')

    items = cart.get('items') or []
    updated_flag = False
    price = float(product.get('price') or 0)
    for it in items:
        if str(it.get('product_id')) == str(pid):
            it['quantity'] = qty
            it['price'] = price
            it['product_name'] = product.get('name')
            it['subtotal'] = round(price * qty, 2)
            updated_flag = True
            break

    if not updated_flag:
        raise ValueError('item not in cart')

    total_amount = _compute_total(items)
    cart_col.update_one({'_id': cart['_id']}, {
        '$set': {
            'items': items,
            'total_amount': total_amount,
        }
    })
    updated = cart_col.find_one({'_id': cart['_id']})
    return serialize_cart(updated)


def remove_from_cart(db, user_id: str, product_id: str) -> Dict[str, Any]:
    cart_col = get_cart_collection(db)
    cart = _find_or_create_cart(db, user_id)
    try:
        pid = ObjectId(product_id)
    except Exception:
        raise ValueError('invalid product_id')

    items = cart.get('items') or []
    new_items = [it for it in items if str(it.get('product_id')) != str(pid)]

    total_amount = _compute_total(new_items)
    cart_col.update_one({'_id': cart['_id']}, {
        '$set': {
            'items': new_items,
            'total_amount': total_amount,
        }
    })
    updated = cart_col.find_one({'_id': cart['_id']})
    return serialize_cart(updated)

