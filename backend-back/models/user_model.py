from datetime import datetime
from typing import Any, Dict, Optional

from bson import ObjectId


COLLECTION_NAME = 'users'


def get_collection(db):
    return db.get_collection(COLLECTION_NAME)


def ensure_indexes(db) -> None:
    col = get_collection(db)
    # Unique index on normalized email
    col.create_index('email', unique=True, sparse=False)


REQUIRED_FIELDS = {'name', 'email', 'pass', 'address', 'mob', 'gender'}


def _normalize_email(value: Optional[str]) -> Optional[str]:
    if not value:
        return None
    return value.strip().lower()


def normalize_user_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    now = datetime.utcnow()
    doc: Dict[str, Any] = {
        'created_at': now,
        'updated_at': now,
    }

    # Required typed fields
    name = payload.get('name')
    email = _normalize_email(payload.get('email'))
    password = payload.get('pass')
    address = payload.get('address')
    mob = payload.get('mob')
    gender = payload.get('gender')

    if isinstance(name, str):
        doc['name'] = name.strip()
    if isinstance(email, str):
        doc['email'] = email
    if isinstance(password, str):
        doc['pass'] = password
    if isinstance(address, str):
        doc['address'] = address.strip()
    if isinstance(mob, (str, int)):
        doc['mob'] = str(mob).strip()
    if isinstance(gender, str):
        doc['gender'] = gender.strip().lower()

    return doc


def serialize_user(doc: Dict[str, Any]) -> Dict[str, Any]:
    d = dict(doc)
    _id = d.get('_id')
    if isinstance(_id, ObjectId):
        d['_id'] = str(_id)
    # Never expose password or hash fields
    d.pop('pass', None)
    d.pop('hashed_password', None)
    return d

# ➤ stores user details (login/signup info)Defines how user data is stored — name, email, password, address, etc.

### ===============================================
### File: cart_model.py
### -----------------------------------------------
### PURPOSE:
###     Defines schema for user shopping carts.
###     Each user has one active cart at a time.
###
### FIELDS:
###     - _id: ObjectId
###     - user_id: String (refers to user_model.user_id)
###     - items: Array of Objects:
###           { product_id, product_name, quantity, price, subtotal }
###     - total_amount: Number
###     - created_at / updated_at: Date
###
### LOGIC:
###     - Items are added/updated/removed via cart_service.py.
###     - Cart total is auto-calculated when items change.
###     - Used to prepare order details before payment.
###
### INTERACTIONS:
###     routes/user_cart.py → services/cart_service.py → models/cart_model.py
### ===============================================
