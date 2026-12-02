from typing import Any, Dict, List

from bson import ObjectId
from flask import Blueprint, current_app, request

from models.product_model import get_collection as get_product_collection, serialize_product


user_products_bp = Blueprint('user_products', __name__)


@user_products_bp.get('/')
def list_products():
    col = get_product_collection(current_app.db)

    # Optional basic filters for frontend use
    query: Dict[str, Any] = {}
    category = request.args.get('category')
    status = request.args.get('status') or 'active'
    search = request.args.get('q')

    if category:
        query['category'] = category
    if status:
        query['status'] = status
    if search:
        query['$text'] = {'$search': search}

    limit = request.args.get('limit', default=50, type=int)
    skip = request.args.get('skip', default=0, type=int)

    items = list(col.find(query).skip(skip).limit(limit))
    return {"items": [serialize_product(x) for x in items]}, 200


@user_products_bp.get('/<product_id>')
def get_product(product_id: str):
    col = get_product_collection(current_app.db)
    try:
        _id = ObjectId(product_id)
    except Exception:
        return {"message": "invalid id"}, 400
    doc = col.find_one({'_id': _id})
    if not doc:
        return {"message": "not found"}, 404
    return serialize_product(doc), 200

