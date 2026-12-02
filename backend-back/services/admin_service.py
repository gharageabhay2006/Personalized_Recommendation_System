from typing import Any, Dict, List, Optional

from bson import ObjectId

from models.user_model import get_collection as get_user_collection, serialize_user
from models.order_model import get_collection as get_order_collection, serialize_order
from models.message_model import get_collection as get_message_collection, serialize_message


def get_all_users(db, *, limit: int = 50, skip: int = 0) -> List[Dict[str, Any]]:
    """Get all users for admin dashboard"""
    col = get_user_collection(db)
    items = list(col.find().skip(skip).limit(limit))
    return [serialize_user(x) for x in items]


def get_all_orders(db, *, limit: int = 50, skip: int = 0) -> List[Dict[str, Any]]:
    """Get all orders for admin dashboard"""
    col = get_order_collection(db)
    items = list(col.find().sort('created_at', -1).skip(skip).limit(limit))
    return [serialize_order(x) for x in items]


def get_all_messages(db, *, limit: int = 50, skip: int = 0) -> List[Dict[str, Any]]:
    """Get all messages for admin dashboard"""
    col = get_message_collection(db)
    items = list(col.find().sort('created_at', -1).skip(skip).limit(limit))
    return [serialize_message(x) for x in items]


def delete_user_by_admin(db, *, user_id: str) -> bool:
    """Delete user and related data (carts, orders)"""
    try:
        _id = ObjectId(user_id)
    except Exception:
        return False
    
    # Delete user
    users_col = get_user_collection(db)
    result = users_col.delete_one({'_id': _id})
    
    if result.deleted_count == 1:
        # Cascade delete related data
        db.carts.delete_many({'user_id': str(user_id)})
        # Note: Orders are kept for audit trail, but could be deleted if needed
        return True
    return False


def get_user_by_id(db, *, user_id: str) -> Optional[Dict[str, Any]]:
    """Get specific user by ID"""
    col = get_user_collection(db)
    try:
        _id = ObjectId(user_id)
    except Exception:
        return None
    
    doc = col.find_one({'_id': _id})
    return serialize_user(doc) if doc else None


def get_admin_stats(db) -> Dict[str, Any]:
    """Get admin dashboard statistics"""
    stats = {
        'total_users': db.users.count_documents({}),
        'total_orders': db.orders.count_documents({}),
        'pending_orders': db.orders.count_documents({'status': 'Pending'}),
        'accepted_orders': db.orders.count_documents({'status': 'Accepted'}),
        'denied_orders': db.orders.count_documents({'status': 'Denied'}),
        'total_products': db.products.count_documents({}),
        'total_messages': db.messages.count_documents({}),
    }
    return stats