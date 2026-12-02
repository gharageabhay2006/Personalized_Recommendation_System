from typing import Any, Dict, Optional

import requests

from models.message_model import (
    ensure_indexes as ensure_message_indexes,
    get_collection as get_message_collection,
    new_message_document,
    serialize_message,
)


def _format_whatsapp_text(*, user: Dict[str, Any] | None, order: Dict[str, Any] | None, note: str | None = None) -> str:
    parts = []
    if user:
        parts.append(f"User: {user.get('name')} | {user.get('email')} | {user.get('address')}")
    if order:
        items = order.get('items') or []
        items_text = ', '.join([f"{it.get('product_name')} x{it.get('quantity')}" for it in items])
        parts.append(f"Order: total_items={order.get('total_items')} total_amount={order.get('total_amount')} [{items_text}]")
        parts.append(f"Payment: {order.get('payment_type')} | Status: {order.get('status')}")
    if note:
        parts.append(f"Note: {note}")
    return ' \n'.join([p for p in parts if p])


def send_whatsapp_and_log(
    db,
    *,
    app_config,
    user: Dict[str, Any] | None,
    order: Dict[str, Any] | None,
    note: str | None = None,
) -> Dict[str, Any]:
    ensure_message_indexes(db)
    col = get_message_collection(db)

    # Build message content
    text = _format_whatsapp_text(user=user, order=order, note=note)

    # Prepare log document
    user_id = (user or {}).get('_id')
    order_id = (order or {}).get('_id')
    log_doc = new_message_document(
        user_id=user_id,
        order_id=order_id,
        channel='whatsapp',
        content=text,
        meta={'type': 'admin_notification'},
    )

    # Send via TextMeBot if configured
    admin_phone = getattr(app_config, 'ADMIN_PHONE', None) or app_config.get('ADMIN_PHONE') if isinstance(app_config, dict) else None
    textme_key = getattr(app_config, 'TEXTMEBOT_API_KEY', None) or app_config.get('TEXTMEBOT_API_KEY') if isinstance(app_config, dict) else None

    if admin_phone and textme_key and text:
        try:
            # TextMeBot API: https://api.textmebot.com/send.php
            params = {
                'phone': admin_phone,
                'text': text,
                'apikey': textme_key,
            }
            
            response = requests.get('https://api.textmebot.com/send.php', params=params, timeout=10)
            if response.status_code == 200:
                print(f"✅ WhatsApp message sent successfully to {admin_phone}")
            else:
                print(f"❌ WhatsApp send failed: {response.status_code} - {response.text}")
        except Exception:
            # Swallow errors to not block order flow; still log in DB
            pass

    res = col.insert_one(log_doc)
    created = col.find_one({'_id': res.inserted_id})
    return serialize_message(created)


def list_messages(db, *, limit: int = 50, skip: int = 0) -> Dict[str, Any]:
    col = get_message_collection(db)
    items = list(col.find().sort('created_at', -1).skip(skip).limit(limit))
    return {'items': [serialize_message(x) for x in items]}

# ➤ TextMeBot: Send WhatsApp to admin & log in DB