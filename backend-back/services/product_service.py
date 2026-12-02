from typing import Any, Dict, List, Optional

from bson import ObjectId

from models.product_model import (
    get_collection,
    ensure_indexes,
    normalize_product_payload,
    serialize_product,
)


def create_product(db, payload: Dict[str, Any]) -> Dict[str, Any]:
    ensure_indexes(db)
    doc = normalize_product_payload(payload, for_update=False)
    if 'name' not in doc:
        raise ValueError('name is required')
    col = get_collection(db)
    result = col.insert_one(doc)
    created = col.find_one({'_id': result.inserted_id})
    return serialize_product(created)


def list_products(db, limit: int = 50, skip: int = 0) -> List[Dict[str, Any]]:
    col = get_collection(db)
    items = list(col.find().skip(skip).limit(limit))
    return [serialize_product(x) for x in items]


def get_product(db, product_id: str) -> Optional[Dict[str, Any]]:
    col = get_collection(db)
    try:
        _id = ObjectId(product_id)
    except Exception:
        return None
    doc = col.find_one({'_id': _id})
    return serialize_product(doc) if doc else None


def update_product(db, product_id: str, payload: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    col = get_collection(db)
    try:
        _id = ObjectId(product_id)
    except Exception:
        return None
    update_doc = normalize_product_payload(payload, for_update=True)
    if not update_doc:
        return get_product(db, product_id)
    col.update_one({'_id': _id}, {'$set': update_doc})
    return get_product(db, product_id)


def delete_product(db, product_id: str) -> bool:
    col = get_collection(db)
    try:
        _id = ObjectId(product_id)
    except Exception:
        return False
    res = col.delete_one({'_id': _id})
    return res.deleted_count == 1


