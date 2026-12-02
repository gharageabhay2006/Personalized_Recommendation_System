from flask import Blueprint, request, current_app

from services.product_service import (
    create_product as svc_create,
    list_products as svc_list,
    get_product as svc_get,
    update_product as svc_update,
    delete_product as svc_delete,
)
from utils.file_upload import parse_formdata_to_product_payload


admin_products_bp = Blueprint('admin_products', __name__)


def _get_product_data():
    """
    Get product data from request, handling both JSON and FormData.
    Returns dict suitable for product service functions.
    """
    # Check if request is multipart/form-data (FormData)
    if request.content_type and 'multipart/form-data' in request.content_type:
        # Handle FormData with file uploads
        upload_dir = current_app.config.get('UPLOAD_FOLDER', 'uploads/products')
        return parse_formdata_to_product_payload(request, upload_dir)
    else:
        # Handle JSON request
        return request.get_json(silent=True) or {}


@admin_products_bp.post('/')
def create_product():
    try:
        data = _get_product_data()
        created = svc_create(current_app.db, data)
        return created, 201
    except ValueError as e:
        return {"message": str(e)}, 400
    except Exception as e:
        return {"message": f"Error processing request: {str(e)}"}, 400


@admin_products_bp.get('/')
def list_products():
    items = svc_list(current_app.db, limit=50)
    return {"items": items}, 200


@admin_products_bp.get('/<product_id>')
def get_product(product_id: str):
    doc = svc_get(current_app.db, product_id)
    if not doc:
        return {"message": "not found"}, 404
    return doc, 200


@admin_products_bp.put('/<product_id>')
def update_product(product_id: str):
    try:
        data = _get_product_data()
        doc = svc_update(current_app.db, product_id, data)
        if not doc:
            return {"message": "not found"}, 404
        return doc, 200
    except ValueError as e:
        return {"message": str(e)}, 400
    except Exception as e:
        return {"message": f"Error processing request: {str(e)}"}, 400


@admin_products_bp.delete('/<product_id>')
def delete_product(product_id: str):
    ok = svc_delete(current_app.db, product_id)
    if not ok:
        return {"message": "not found"}, 404
    return {"deleted": True}, 200


