from datetime import datetime
from typing import Any, Dict

from bson import ObjectId


COLLECTION_NAME = 'messages'


def get_collection(db):
    return db.get_collection(COLLECTION_NAME)


def ensure_indexes(db) -> None:
    col = get_collection(db)
    col.create_index('user_id')
    col.create_index('order_id')
    col.create_index('channel')
    col.create_index('created_at')


def serialize_message(doc: Dict[str, Any]) -> Dict[str, Any]:
    d = dict(doc)
    _id = d.get('_id')
    if isinstance(_id, ObjectId):
        d['_id'] = str(_id)
    return d


def new_message_document(
    *,
    user_id: str | None,
    order_id: str | None,
    channel: str,
    content: str,
    meta: Dict[str, Any] | None = None,
) -> Dict[str, Any]:
    now = datetime.utcnow()
    return {
        'user_id': str(user_id) if user_id is not None else None,
        'order_id': str(order_id) if order_id is not None else None,
        'channel': channel,
        'content': content,
        'meta': meta or {},
        'created_at': now,
        'updated_at': now,
    }


