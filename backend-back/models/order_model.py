from datetime import datetime
from typing import Any, Dict, List

from bson import ObjectId


COLLECTION_NAME = 'orders'


def get_collection(db):
    return db.get_collection(COLLECTION_NAME)


def ensure_indexes(db) -> None:
    col = get_collection(db)
    col.create_index('user_id')
    col.create_index('status')
    col.create_index('created_at')


def serialize_order(doc: Dict[str, Any]) -> Dict[str, Any]:
    d = dict(doc)
    _id = d.get('_id')
    if isinstance(_id, ObjectId):
        d['_id'] = str(_id)
    # Normalize product_id inside items
    items = d.get('items') or []
    norm_items: List[Dict[str, Any]] = []
    for it in items:
        x = dict(it)
        pid = x.get('product_id')
        if isinstance(pid, ObjectId):
            x['product_id'] = str(pid)
        norm_items.append(x)
    d['items'] = norm_items
    return d


def new_order_document(
    *,
    user_id: str,
    items: List[Dict[str, Any]],
    total_items: int,
    total_amount: float,
    payment_type: str = 'COD',
    status: str = 'Pending',
) -> Dict[str, Any]:
    now = datetime.utcnow()
    return {
        'user_id': str(user_id).strip(),
        'items': items,
        'total_items': int(total_items),
        'total_amount': float(round(total_amount, 2)),
        'payment_type': payment_type,
        'status': status,
        'created_at': now,
        'updated_at': now,
    }

