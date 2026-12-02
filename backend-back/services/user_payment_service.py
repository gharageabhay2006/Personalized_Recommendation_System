# ➤ handles user payments
### ===============================================
### File: user_payment_service.py
### -----------------------------------------------
### PURPOSE:
###     Controls payment workflow for user orders.
###
### LOGIC:
###     - initiate_payment(order_id, method)
###     - confirm_payment(order_id, transaction_status)
###     - update_order_payment(order_id)
###
### NOTES:
###     - Handles both offline and online payment flow.
###     - Stores transaction reference in payment_model.
###     - Marks order as paid upon success.
###
### INTERACTIONS:
###     models/payment_model.py + models/order_model.py
### ===============================================

from datetime import datetime
from typing import Any, Dict, Optional

import stripe
from bson import ObjectId

from models.order_model import get_collection as get_order_collection
from models.payment_model import (
    ensure_indexes as ensure_payment_indexes,
    get_collection as get_payment_collection,
    new_payment_document,
    serialize_payment,
)


def _get_order(db, *, order_id: str) -> Dict[str, Any]:
    col = get_order_collection(db)
    try:
        _id = ObjectId(order_id)
    except Exception:
        raise ValueError('invalid order_id')
    doc = col.find_one({'_id': _id})
    if not doc:
        raise ValueError('order not found')
    return doc


def initiate_payment(db, *, order_id: str, user_id: str, method: str, stripe_secret_key: Optional[str] = None) -> Dict[str, Any]:
    method = (method or '').lower()
    if method not in ('online', 'offline'):
        raise ValueError('method must be online or offline')

    order = _get_order(db, order_id=order_id)

    ensure_payment_indexes(db)
    payments = get_payment_collection(db)

    amount = float(order.get('total_amount') or 0)
    currency = 'usd'

    if method == 'offline':
        # Record COD payment intent immediately as succeeded upon delivery later
        pay_doc = new_payment_document(
            order_id=str(order_id),
            user_id=str(user_id),
            amount=amount,
            currency=currency,
            method='offline',
            provider='cod',
            status='requires_action',  # awaiting delivery/collection
            provider_payment_intent_id=None,
            metadata={'note': 'Cash on Delivery initiated'},
        )
        res = payments.insert_one(pay_doc)
        created = payments.find_one({'_id': res.inserted_id})
        return serialize_payment(created)

    # Online via Stripe: create real PaymentIntent
    if not stripe_secret_key:
        raise ValueError('STRIPE_SECRET_KEY is required for online payments')

    try:
        stripe.api_key = stripe_secret_key
        
        # Convert amount to cents (Stripe uses smallest currency unit)
        amount_cents = int(amount * 100)
        
        # Create Stripe PaymentIntent
        intent = stripe.PaymentIntent.create(
            amount=amount_cents,
            currency=currency,
            metadata={
                'order_id': str(order_id),
                'user_id': str(user_id),
            },
            automatic_payment_methods={
                'enabled': True,
            },
        )
        
        payment_intent_id = intent.id
        client_secret = intent.client_secret
        
        # Store payment record in DB
        pay_doc = new_payment_document(
            order_id=str(order_id),
            user_id=str(user_id),
            amount=amount,
            currency=currency,
            method='online',
            provider='stripe',
            status='requires_action',
            provider_payment_intent_id=payment_intent_id,
            metadata={
                'mode': 'test',
                'client_secret': client_secret,  # Store for frontend
                'stripe_intent_id': payment_intent_id,
            },
        )
        res = payments.insert_one(pay_doc)
        created = payments.find_one({'_id': res.inserted_id})
        serialized = serialize_payment(created)
        
        # Add client_secret to response for frontend
        serialized['client_secret'] = client_secret
        
        return serialized
        
    except stripe.error.StripeError as e:
        raise ValueError(f'Stripe error: {str(e)}')
    except Exception as e:
        raise ValueError(f'Payment initiation failed: {str(e)}')


def confirm_payment(
    db,
    *,
    order_id: str,
    provider_payment_intent_id: Optional[str],
    outcome: str,
) -> Dict[str, Any]:
    outcome = (outcome or '').lower()
    if outcome not in ('succeeded', 'failed', 'canceled'):
        raise ValueError('outcome must be one of succeeded, failed, canceled')

    payments = get_payment_collection(db)

    query: Dict[str, Any] = {'order_id': str(order_id)}
    if provider_payment_intent_id:
        query['provider_payment_intent_id'] = provider_payment_intent_id

    doc = payments.find_one(query)
    if not doc:
        raise ValueError('payment not found')

    payments.update_one({'_id': doc['_id']}, {
        '$set': {'status': outcome, 'updated_at': datetime.utcnow()}
    })

    # Update order status on success
    if outcome == 'succeeded':
        orders = get_order_collection(db)
        try:
            _id = ObjectId(order_id)
        except Exception:
            raise ValueError('invalid order_id')
        orders.update_one({'_id': _id}, {'$set': {'status': 'Paid', 'updated_at': datetime.utcnow()}})

    updated = payments.find_one({'_id': doc['_id']})
    return serialize_payment(updated)


def get_payment_status(db, *, order_id: str) -> Dict[str, Any]:
    payments = get_payment_collection(db)
    doc = payments.find_one({'order_id': str(order_id)}, sort=[('created_at', -1)])
    if not doc:
        raise ValueError('payment not found')
    data = serialize_payment(doc)
    return {'order_id': data.get('order_id'), 'status': data.get('status'), 'provider_payment_intent_id': data.get('provider_payment_intent_id')}
