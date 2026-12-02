from typing import Any, Dict, List, Optional

from bson import ObjectId

from models.order_model import get_collection, serialize_order


def fetch_all_orders(db, *, limit: int = 50, skip: int = 0) -> List[Dict[str, Any]]:
    """Fetch all orders for admin dashboard"""
    col = get_collection(db)
    items = list(col.find().sort('created_at', -1).skip(skip).limit(limit))
    return [serialize_order(x) for x in items]


def update_order_status(db, *, order_id: str, status: str) -> Optional[Dict[str, Any]]:
    """Update order status (Accept/Deny)"""
    col = get_collection(db)
    try:
        _id = ObjectId(order_id)
    except Exception:
        return None
    
    # Update order status
    result = col.update_one(
        {'_id': _id}, 
        {'$set': {'status': status, 'updated_at': __import__('datetime').datetime.utcnow()}}
    )
    
    if result.matched_count == 1:
        updated = col.find_one({'_id': _id})
        return serialize_order(updated)
    return None


def delete_order(db, *, order_id: str) -> bool:
    """Delete order and related payments"""
    col = get_collection(db)
    try:
        _id = ObjectId(order_id)
    except Exception:
        return False
    
    # Delete order
    result = col.delete_one({'_id': _id})
    if result.deleted_count == 1:
        # Also delete related payments
        payments_col = db.get_collection('payments')
        payments_col.delete_many({'order_id': str(order_id)})
        return True
    return False


def get_order_by_id(db, *, order_id: str) -> Optional[Dict[str, Any]]:
    """Get specific order by ID"""
    col = get_collection(db)
    try:
        _id = ObjectId(order_id)
    except Exception:
        return None
    
    doc = col.find_one({'_id': _id})
    return serialize_order(doc) if doc else None
