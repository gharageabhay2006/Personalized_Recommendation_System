from datetime import datetime
from typing import Any, Dict, List

from bson import ObjectId


COLLECTION_NAME = 'carts'


def get_collection(db):
    return db.get_collection(COLLECTION_NAME)


def ensure_indexes(db) -> None:
    col = get_collection(db)
    # One active cart per user
    col.create_index('user_id', unique=True, sparse=False)


def serialize_cart(doc: Dict[str, Any]) -> Dict[str, Any]:
    d = dict(doc)
    _id = d.get('_id')
    if isinstance(_id, ObjectId):
        d['_id'] = str(_id)
    items = d.get('items') or []
    norm_items: List[Dict[str, Any]] = []
    for it in items:
        normalized = dict(it)
        pid = normalized.get('product_id')
        if isinstance(pid, ObjectId):
            normalized['product_id'] = str(pid)
        norm_items.append(normalized)
    d['items'] = norm_items
    return d


def new_cart_document(user_id: str) -> Dict[str, Any]:
    now = datetime.utcnow()
    return {
        'user_id': str(user_id).strip(),
        'items': [],
        'total_amount': 0.0,
        'created_at': now,
        'updated_at': now,
    }

