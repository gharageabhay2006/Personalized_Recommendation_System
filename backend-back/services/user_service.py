from typing import Any, Dict, Optional

from bson import ObjectId
from werkzeug.security import check_password_hash, generate_password_hash

from models.user_model import (
    ensure_indexes,
    get_collection,
    normalize_user_payload,
    serialize_user,
)


def _validate_required_fields(payload: Dict[str, Any]) -> Optional[str]:
    required = ['name', 'email', 'pass', 'address', 'mob', 'gender']
    missing = [f for f in required if not payload.get(f)]
    if missing:
        return 'Missing fields: ' + ', '.join(missing)
    return None


def register_user(db, payload: Dict[str, Any]) -> Dict[str, Any]:
    ensure_indexes(db)

    error = _validate_required_fields(payload)
    if error:
        raise ValueError(error)

    col = get_collection(db)
    norm = normalize_user_payload(payload)

    # Enforce unique email
    existing = col.find_one({'email': norm.get('email')})
    if existing:
        raise ValueError('Email already registered')

    # Hash password; keep raw key name as 'pass' in payload inputs, but store hashed
    raw_password = payload.get('pass')
    norm['hashed_password'] = generate_password_hash(str(raw_password))
    # Do not store raw password
    norm.pop('pass', None)

    result = col.insert_one(norm)
    created = col.find_one({'_id': result.inserted_id})
    return serialize_user(created)


def login_user(db, payload: Dict[str, Any]) -> Dict[str, Any]:
    email = payload.get('email')
    password = payload.get('pass')
    if not email or not password:
        raise ValueError('email and pass are required')

    col = get_collection(db)
    user = col.find_one({'email': str(email).strip().lower()})
    if not user or not check_password_hash(user.get('hashed_password', ''), str(password)):
        raise ValueError('invalid credentials')

    # No JWT/session issuance as requested; return basic profile
    return serialize_user(user)


def update_user(db, payload: Dict[str, Any]) -> Dict[str, Any]:
    ensure_indexes(db)
    
    user_id = payload.get('user_id')
    if not user_id:
        raise ValueError('user_id is required')
    
    col = get_collection(db)
    
    # Validate user_id format and find user
    try:
        user_oid = ObjectId(user_id)
    except Exception:
        raise ValueError('invalid user_id')
    
    user = col.find_one({'_id': user_oid})
    if not user:
        raise ValueError('user not found')
    
    # Build update document
    from datetime import datetime
    update_doc: Dict[str, Any] = {
        'updated_at': datetime.utcnow()
    }
    
    # Update name if provided
    if 'name' in payload and payload['name']:
        update_doc['name'] = str(payload['name']).strip()
    
    # Update email if provided (check uniqueness)
    if 'email' in payload and payload['email']:
        new_email = str(payload['email']).strip().lower()
        # Only check uniqueness if email is different from current
        if new_email != user.get('email'):
            existing = col.find_one({'email': new_email})
            if existing:
                raise ValueError('Email already registered')
            update_doc['email'] = new_email
    
    # Update password if provided
    if 'pass' in payload and payload['pass']:
        raw_password = str(payload['pass'])
        update_doc['hashed_password'] = generate_password_hash(raw_password)
    
    # Update address if provided
    if 'address' in payload and payload['address']:
        update_doc['address'] = str(payload['address']).strip()
    
    # Update mobile if provided
    if 'mob' in payload and payload['mob']:
        update_doc['mob'] = str(payload['mob']).strip()
    
    # Update gender if provided
    if 'gender' in payload and payload['gender']:
        update_doc['gender'] = str(payload['gender']).strip().lower()
    
    # If no fields to update (except updated_at), raise error
    if len(update_doc) == 1:  # Only updated_at
        raise ValueError('No fields provided to update')
    
    # Perform update
    col.update_one({'_id': user_oid}, {'$set': update_doc})
    
    # Return updated user
    updated = col.find_one({'_id': user_oid})
    return serialize_user(updated)

