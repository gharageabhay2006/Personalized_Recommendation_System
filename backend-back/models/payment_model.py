from datetime import datetime
from typing import Any, Dict

from bson import ObjectId


COLLECTION_NAME = 'payments'


def get_collection(db):
    return db.get_collection(COLLECTION_NAME)


def ensure_indexes(db) -> None:
    col = get_collection(db)
    col.create_index('order_id')
    col.create_index('user_id')
    col.create_index('status')
    col.create_index('provider')
    col.create_index('created_at')


def serialize_payment(doc: Dict[str, Any]) -> Dict[str, Any]:
    d = dict(doc)
    _id = d.get('_id')
    if isinstance(_id, ObjectId):
        d['_id'] = str(_id)
    return d


def new_payment_document(
    *,
    order_id: str,
    user_id: str,
    amount: float,
    currency: str,
    method: str,  # 'online' | 'offline'
    provider: str,  # 'stripe' | 'cod'
    status: str = 'initiated',  # initiated | requires_action | succeeded | failed | canceled
    provider_payment_intent_id: str | None = None,
    metadata: Dict[str, Any] | None = None,
) -> Dict[str, Any]:
    now = datetime.utcnow()
    return {
        'order_id': str(order_id),
        'user_id': str(user_id),
        'amount': float(round(amount, 2)),
        'currency': currency,
        'method': method,
        'provider': provider,
        'status': status,
        'provider_payment_intent_id': provider_payment_intent_id,
        'metadata': metadata or {},
        'created_at': now,
        'updated_at': now,
    }



